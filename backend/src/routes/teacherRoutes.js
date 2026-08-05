import express from "express";

import { requireAuth, requireRole } from "../middleware/auth.js";
import Batch from "../models/Batch.js";
import Question from "../models/Question.js";
import SalaryRecord from "../models/SalaryRecord.js";
import Test from "../models/Test.js";
import TestImport from "../models/TestImport.js";
import User from "../models/User.js";
import {
  normalizeScannedQuestion,
  parseQuestionsFromText,
  scanQuestionImage,
} from "../services/smartQuestionService.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = express.Router();
const letters = ["A", "B", "C", "D"];

router.use(requireAuth, requireRole("teacher"));

const assignedBatch = (teacherId, batchId) => Batch.findOne({
  _id: batchId,
  isActive: true,
  "teacherAssignments.teacher": teacherId,
});

const assignedSubject = (batch, teacherId, subject) => batch.teacherAssignments.some(
  (item) => item.teacher.toString() === teacherId.toString() && item.subject === subject,
);

const questionTotal = (questions) => questions.reduce((sum, question) => sum + Number(question.marks || 0), 0);

router.get(
  "/dashboard",
  asyncHandler(async (req, res) => {
    const records = await SalaryRecord.find({ teacher: req.user._id }).sort({ month: -1 });
    const batches = await Batch.find({ isActive: true, "teacherAssignments.teacher": req.user._id })
      .sort({ stream: 1, targetExam: 1, name: 1 }).lean();
    const batchIds = batches.map((batch) => batch._id);
    const counts = batchIds.length ? await User.aggregate([
      { $match: { role: "student", batchRef: { $in: batchIds }, isActive: true } },
      { $group: { _id: "$batchRef", count: { $sum: 1 } } },
    ]) : [];
    const countByBatch = new Map(counts.map((item) => [item._id.toString(), item.count]));
    const summary = records.reduce((result, record) => {
      result.total += Number(record.netAmount || 0);
      if (record.status === "paid") result.paid += Number(record.netAmount || 0);
      else result.pending += Number(record.netAmount || 0);
      return result;
    }, { total: 0, paid: 0, pending: 0 });
    res.json({ records, summary, batches: batches.map((batch) => ({
      ...batch,
      studentCount: countByBatch.get(batch._id.toString()) || 0,
      mySubjects: (batch.teacherAssignments || []).filter((assignment) => assignment.teacher.toString() === req.user._id.toString()).map((assignment) => assignment.subject),
    })) });
  }),
);

router.get(
  "/batches/:batchId/students",
  asyncHandler(async (req, res) => {
    const batch = await assignedBatch(req.user._id, req.params.batchId).lean();
    if (!batch) return res.status(404).json({ message: "Assigned batch was not found." });
    const students = await User.find({ role: "student", batchRef: batch._id, isActive: true })
      .select("name admissionNumber rollNumber phone guardianName guardianPhone stream targetExam batch")
      .sort({ rollNumber: 1, name: 1 }).lean();
    res.json({ batch: { _id: batch._id, name: batch.name }, students });
  }),
);

router.get(
  "/question-bank",
  asyncHandler(async (req, res) => {
    const questions = await Question.find({ createdBy: req.user._id, isActive: true })
      .sort({ createdAt: -1 }).limit(250).lean();
    res.json({ questions });
  }),
);

router.post(
  "/question-bank",
  asyncHandler(async (req, res) => {
    const normalized = normalizeScannedQuestion(req.body, {}, { allowUnknown: false });
    if (!normalized.valid || !letters.includes(normalized.correctAnswer)) {
      return res.status(400).json({ message: "Enter the question, four options, subject and correct answer." });
    }
    const question = await Question.create({ ...normalized, source: "manual", createdBy: req.user._id });
    res.status(201).json({ message: "Question saved to your question bank.", question });
  }),
);

router.post(
  "/smart-scans",
  asyncHandler(async (req, res) => {
    const defaults = { subject: String(req.body?.subject || "").trim(), chapter: String(req.body?.chapter || "").trim(), marks: Number(req.body?.marks) || 1 };
    if (!defaults.subject) return res.status(400).json({ message: "Choose the subject before scanning." });
    const sourceName = String(req.body?.sourceName || "Question scan").trim().slice(0, 160);
    const hasImage = Boolean(String(req.body?.imageData || "").trim());
    const extraction = hasImage
      ? await scanQuestionImage({ imageData: req.body.imageData, defaults })
      : parseQuestionsFromText(req.body?.text, defaults);
    if (!extraction.questions.length) return res.status(400).json({ message: "No MCQs were detected. Use clear question numbering and A/B/C/D options, then try again." });
    const draft = await TestImport.create({
      createdBy: req.user._id,
      sourceName,
      sourceType: hasImage ? "image" : "text",
      subject: defaults.subject,
      chapter: defaults.chapter,
      extractionMethod: hasImage ? "ai_vision" : "text_parser",
      questions: extraction.questions.map((question) => ({
        question: question.question,
        options: question.options,
        correctAnswer: question.correctAnswer,
        subject: question.subject,
        chapter: question.chapter,
        topic: question.topic,
        difficulty: question.difficulty,
        marks: question.marks,
        explanation: question.explanation,
        confidence: question.confidence,
        selected: question.selected,
      })),
      warnings: extraction.warnings || [],
    });
    res.status(201).json({ message: `${extraction.questions.length} questions scanned. Review before saving.`, draft });
  }),
);

router.get(
  "/smart-scans/:importId",
  asyncHandler(async (req, res) => {
    const draft = await TestImport.findOne({ _id: req.params.importId, createdBy: req.user._id }).lean();
    if (!draft) return res.status(404).json({ message: "Scan draft was not found." });
    res.json({ draft });
  }),
);

router.post(
  "/smart-scans/:importId/commit",
  asyncHandler(async (req, res) => {
    const draft = await TestImport.findOne({ _id: req.params.importId, createdBy: req.user._id });
    if (!draft || draft.status !== "review") return res.status(404).json({ message: "This scan draft is no longer available." });
    const submitted = Array.isArray(req.body?.questions) ? req.body.questions : draft.questions;
    const selected = submitted.filter((item) => item?.selected !== false).map((item) => normalizeScannedQuestion(item, { subject: draft.subject, chapter: draft.chapter }, { allowUnknown: false }));
    if (!selected.length) return res.status(400).json({ message: "Select at least one question to save." });
    if (selected.some((question) => !question.valid)) return res.status(400).json({ message: "Complete all selected questions and set a correct answer before saving." });
    const questions = await Question.insertMany(selected.map((question) => ({
      question: question.question,
      options: question.options,
      correctAnswer: question.correctAnswer,
      subject: question.subject,
      chapter: question.chapter,
      topic: question.topic,
      difficulty: question.difficulty,
      marks: question.marks,
      explanation: question.explanation,
      source: draft.extractionMethod === "ai_vision" ? "smart_scan" : "csv_import",
      scanConfidence: question.confidence || null,
      sourceName: draft.sourceName,
      createdBy: req.user._id,
    })));
    draft.status = "committed";
    draft.committedQuestionIds = questions.map((question) => question._id);
    draft.questions = submitted;
    await draft.save();
    res.json({ message: `${questions.length} questions saved to your question bank.`, questions });
  }),
);

router.get(
  "/tests",
  asyncHandler(async (req, res) => {
    const tests = await Test.find({ createdBy: req.user._id }).populate("batch", "name stream targetExam")
      .populate("questions", "question subject chapter marks").sort({ examDate: -1, createdAt: -1 }).lean();
    res.json({ tests });
  }),
);

router.post(
  "/tests",
  asyncHandler(async (req, res) => {
    const batch = await assignedBatch(req.user._id, req.body?.batchId);
    if (!batch) return res.status(404).json({ message: "You are not assigned to this batch." });
    const subject = String(req.body?.subject || "").trim();
    if (!assignedSubject(batch, req.user._id, subject)) return res.status(403).json({ message: "You can create a test only for your assigned subject." });
    const examDate = new Date(req.body?.examDate);
    if (!String(req.body?.name || "").trim() || Number(req.body?.durationMinutes) <= 0 || Number.isNaN(examDate.getTime())) return res.status(400).json({ message: "Enter the test name, date and duration." });
    const questionIds = [...new Set((Array.isArray(req.body?.questionIds) ? req.body.questionIds : []).map(String))];
    const questions = questionIds.length ? await Question.find({ _id: { $in: questionIds }, createdBy: req.user._id, isActive: true }) : [];
    if (questions.length !== questionIds.length || questions.some((question) => question.subject !== subject)) return res.status(400).json({ message: "Choose only your active questions from this subject." });
    const status = req.body?.publish ? "published" : "draft";
    if (status === "published" && !questions.length) return res.status(400).json({ message: "Add at least one reviewed question before publishing." });
    const test = await Test.create({
      name: String(req.body.name).trim(), batch: batch._id, subject, chapter: String(req.body?.chapter || "").trim(), examType: batch.targetExam,
      totalMarks: questionTotal(questions) || Number(req.body?.totalMarks) || 1, negativeMarking: Math.max(0, Number(req.body?.negativeMarking || 0)),
      examDate, durationMinutes: Number(req.body.durationMinutes), instructions: String(req.body?.instructions || "").trim(), description: String(req.body?.description || "").trim(),
      questions: questions.map((question) => question._id), shuffleQuestions: req.body?.shuffleQuestions !== false, shuffleOptions: Boolean(req.body?.shuffleOptions),
      status, createdBy: req.user._id, publishedAt: status === "published" ? new Date() : null,
    });
    res.status(201).json({ message: status === "published" ? "Test published to the assigned batch." : "Test saved as draft.", test });
  }),
);

router.patch(
  "/tests/:testId/publish",
  asyncHandler(async (req, res) => {
    const test = await Test.findOne({ _id: req.params.testId, createdBy: req.user._id }).populate("questions");
    if (!test) return res.status(404).json({ message: "Test was not found." });
    if (!test.questions.length) return res.status(400).json({ message: "Add at least one reviewed question before publishing." });
    test.totalMarks = questionTotal(test.questions);
    test.status = "published";
    test.publishedAt = new Date();
    await test.save();
    res.json({ message: "Test published to the assigned batch.", test });
  }),
);

export default router;
