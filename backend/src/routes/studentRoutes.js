import express from "express";

import {
  createRazorpayOrder,
  isRazorpayConfigured,
  razorpayKeyId,
  verifyRazorpaySignature,
} from "../config/razorpay.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import FeeAccount from "../models/FeeAccount.js";
import Payment from "../models/Payment.js";
import Test from "../models/Test.js";
import TestResult from "../models/TestResult.js";
import {
  amountRemainingForInstallment,
  applyPayment,
  refreshFeeAccount,
} from "../services/feeService.js";
import { sendPaymentReceiptEmail } from "../services/mailService.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = express.Router();

router.use(requireAuth, requireRole("student"));

const assignedPublishedTest = (student, testId) => Test.findOne({
  _id: testId,
  batch: student.batchRef,
  status: "published",
});

const createReceiptNumber = () =>
  `AA-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Date.now()
    .toString()
    .slice(-7)}`;

router.get(
  "/dashboard",
  asyncHandler(async (req, res) => {
    const account = await FeeAccount.findOne({ student: req.user._id });
    if (account) {
      refreshFeeAccount(account);
      if (account.isModified()) await account.save();
    }

    const payments = await Payment.find({
      student: req.user._id,
      status: "paid",
    })
      .sort({ paidAt: -1 })
      .lean();

    res.json({
      account,
      payments,
      razorpayConfigured: isRazorpayConfigured,
    });
  }),
);

router.get(
  "/tests",
  asyncHandler(async (req, res) => {
    if (!req.user.batchRef) return res.json({ tests: [] });
    const tests = await Test.find({ batch: req.user.batchRef, status: "published" })
      .select("name subject chapter examType totalMarks negativeMarking examDate durationMinutes instructions description questions publishedAt")
      .sort({ examDate: -1, publishedAt: -1 })
      .lean();
    const results = await TestResult.find({ student: req.user._id, test: { $in: tests.map((test) => test._id) } })
      .select("test status score totalMarks submittedAt").lean();
    const resultByTest = new Map(results.map((result) => [result.test.toString(), result]));
    res.json({ tests: tests.map((test) => ({ ...test, questionCount: test.questions?.length || 0, result: resultByTest.get(test._id.toString()) || null })) });
  }),
);

router.get(
  "/tests/:testId",
  asyncHandler(async (req, res) => {
    const test = await assignedPublishedTest(req.user, req.params.testId)
      .populate({ path: "questions", select: "question options subject chapter topic marks" });
    if (!test) return res.status(404).json({ message: "This test is not assigned to you." });
    let result = await TestResult.findOne({ student: req.user._id, test: test._id });
    if (!result) result = await TestResult.create({ student: req.user._id, test: test._id, totalMarks: test.totalMarks });
    res.json({ test, result });
  }),
);

router.post(
  "/tests/:testId/submit",
  asyncHandler(async (req, res) => {
    const test = await assignedPublishedTest(req.user, req.params.testId).populate("questions");
    if (!test) return res.status(404).json({ message: "This test is not assigned to you." });
    const result = await TestResult.findOne({ student: req.user._id, test: test._id });
    if (result?.status === "submitted") return res.status(409).json({ message: "This test has already been submitted." });
    const answerByQuestion = new Map((Array.isArray(req.body?.answers) ? req.body.answers : [])
      .map((answer) => [String(answer?.questionId || ""), String(answer?.selectedAnswer || "").toUpperCase()]));
    let correctAnswers = 0;
    let wrongAnswers = 0;
    let skippedAnswers = 0;
    let score = 0;
    const answers = test.questions.map((question) => {
      const selectedAnswer = ["A", "B", "C", "D"].includes(answerByQuestion.get(question._id.toString())) ? answerByQuestion.get(question._id.toString()) : "";
      const isCorrect = selectedAnswer === question.correctAnswer;
      let marksAwarded = 0;
      if (!selectedAnswer) skippedAnswers += 1;
      else if (isCorrect) { correctAnswers += 1; marksAwarded = Number(question.marks || 0); score += marksAwarded; }
      else { wrongAnswers += 1; marksAwarded = -Number(test.negativeMarking || 0); score += marksAwarded; }
      return { question: question._id, selectedAnswer, isCorrect, marksAwarded };
    });
    const saved = result || new TestResult({ student: req.user._id, test: test._id });
    saved.answers = answers;
    saved.score = Math.max(0, score);
    saved.totalMarks = test.totalMarks;
    saved.correctAnswers = correctAnswers;
    saved.wrongAnswers = wrongAnswers;
    saved.skippedAnswers = skippedAnswers;
    saved.status = "submitted";
    saved.submittedAt = new Date();
    await saved.save();
    res.json({ message: "Test submitted successfully.", result: saved });
  }),
);

router.get(
  "/test-results",
  asyncHandler(async (req, res) => {
    const results = await TestResult.find({ student: req.user._id, status: "submitted" })
      .populate("test", "name subject chapter examType totalMarks examDate")
      .sort({ submittedAt: -1 }).lean();
    res.json({ results });
  }),
);

router.post(
  "/payments/create-order",
  asyncHandler(async (req, res) => {
    if (!isRazorpayConfigured) {
      return res.status(503).json({ message: "Online payments are not configured." });
    }

    const account = await FeeAccount.findOne({ student: req.user._id });
    if (!account) return res.status(404).json({ message: "Fee account was not found." });

    const installmentId = String(req.body?.installmentId || "");
    const amount = amountRemainingForInstallment(account, installmentId);
    if (amount <= 0) {
      return res.status(400).json({ message: "This installment has already been paid." });
    }

    const receipt = `AA${Date.now()}`;
    const order = await createRazorpayOrder({
      amount,
      receipt,
      notes: {
        studentId: req.user._id.toString(),
        feeAccountId: account._id.toString(),
        installmentId,
      },
    });

    const payment = await Payment.create({
      student: req.user._id,
      feeAccount: account._id,
      installmentId,
      amount,
      status: "created",
      method: "razorpay",
      razorpayOrderId: order.id,
    });

    res.status(201).json({
      keyId: razorpayKeyId,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
      },
      paymentRecordId: payment._id,
      student: {
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone,
      },
    });
  }),
);

router.post(
  "/payments/verify",
  asyncHandler(async (req, res) => {
    const {
      paymentRecordId,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    } = req.body || {};

    const payment = await Payment.findOne({
      _id: paymentRecordId,
      student: req.user._id,
    });
    if (!payment) return res.status(404).json({ message: "Payment record was not found." });
    if (payment.status === "paid") {
      return res.json({ message: "Payment was already verified.", payment });
    }
    if (payment.razorpayOrderId !== razorpayOrderId) {
      return res.status(400).json({ message: "Payment order does not match." });
    }
    if (
      !verifyRazorpaySignature({
        orderId: razorpayOrderId,
        paymentId: razorpayPaymentId,
        signature: razorpaySignature,
      })
    ) {
      payment.status = "failed";
      await payment.save();
      return res.status(400).json({ message: "Payment verification failed." });
    }

    const account = await FeeAccount.findOne({
      _id: payment.feeAccount,
      student: req.user._id,
    });
    if (!account) return res.status(404).json({ message: "Fee account was not found." });

    applyPayment(account, payment.amount, payment.installmentId);
    await account.save();

    payment.status = "paid";
    payment.razorpayPaymentId = razorpayPaymentId;
    payment.razorpaySignature = razorpaySignature;
    payment.receiptNumber = createReceiptNumber();
    payment.paidAt = new Date();
    await payment.save();

    sendPaymentReceiptEmail({
      to: req.user.email,
      name: req.user.name,
      amount: payment.amount,
      receiptNumber: payment.receiptNumber,
      method: "Razorpay",
    }).catch((error) =>
      console.warn(`Payment receipt email failed: ${error.message}`),
    );

    return res.json({
      message: "Payment verified successfully.",
      payment,
      account,
    });
  }),
);

export default router;
