import express from "express";
import { randomInt } from "node:crypto";

import { requireAuth, requireRole } from "../middleware/auth.js";
import Enquiry from "../models/Enquiry.js";
import AuditLog from "../models/AuditLog.js";
import Batch from "../models/Batch.js";
import Expense from "../models/Expense.js";
import FeeAccount from "../models/FeeAccount.js";
import Income from "../models/Income.js";
import Payment from "../models/Payment.js";
import SalaryRecord from "../models/SalaryRecord.js";
import User from "../models/User.js";
import {
  applyPayment,
  createInstallmentSchedule,
  refreshFeeAccount,
  reversePayment,
} from "../services/feeService.js";
import {
  sendAccountCredentialsEmail,
  sendAccountStatusEmail,
  sendFeeReminderEmail,
  sendPaymentReceiptEmail,
  sendSalaryUpdateEmail,
} from "../services/mailService.js";
import { createAuditLog } from "../services/auditService.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
  createTemporaryPassword,
  isEmail,
  normalizeEmail,
  sanitizeUser,
} from "../utils/user.js";

const router = express.Router();

router.use(requireAuth, requireRole("admin", "accountant"));
router.use("/dashboard", requireRole("accountant"));
router.use("/fees", requireRole("accountant"));
router.use("/payments", requireRole("accountant"));
router.use("/expenses", requireRole("accountant"));
router.use("/income", requireRole("accountant"));
router.use("/salaries", requireRole("accountant"));
router.use("/enquiries", requireRole("admin"));
router.use("/batches", requireRole("admin"));

const makeAccountNumber = (role) => {
  const prefix = role === "student" ? "STU" : role === "teacher" ? "TCH" : "ACC";
  return `${prefix}-${new Date().getFullYear()}-${randomInt(1000, 9999)}`;
};

const normalizeSubjects = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  return String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

const receiptNumber = () =>
  `AA-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Date.now()
    .toString()
    .slice(-7)}`;

const accountEmail = (promise) =>
  promise.catch((error) =>
    console.warn(`Academy account email failed: ${error.message}`),
  );

const startOfDay = (value = new Date()) =>
  new Date(value.getFullYear(), value.getMonth(), value.getDate());

const nextDay = (value) => new Date(value.getFullYear(), value.getMonth(), value.getDate() + 1);

const startOfMonth = (value = new Date()) =>
  new Date(value.getFullYear(), value.getMonth(), 1);

const nextMonth = (value = new Date()) =>
  new Date(value.getFullYear(), value.getMonth() + 1, 1);

const sumAmount = (items) => Number(items?.[0]?.total || 0);

const validPaymentMethod = (method) =>
  ["cash", "upi", "card", "bank_transfer", "cheque"].includes(method);

const currencyText = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const safeProof = (proof) => {
  const dataUrl = String(proof?.dataUrl || "");
  if (dataUrl.length > 3_500_000) {
    throw new Error("Payment proof must be smaller than 2.5 MB.");
  }
  return {
    fileName: String(proof?.fileName || "").trim().slice(0, 180),
    fileType: String(proof?.fileType || "").trim().slice(0, 120),
    dataUrl,
  };
};

const canManageAccount = (actor, target) =>
  actor.role === "admin"
    ? ["accountant", "student", "teacher"].includes(target.role)
    : false;

const defaultSalaryDueDate = (month) => {
  const [year, monthNumber] = String(month).split("-").map(Number);
  return new Date(year, monthNumber, 0);
};

router.get(
  "/dashboard",
  asyncHandler(async (_req, res) => {
    const todayStart = startOfDay();
    const tomorrowStart = nextDay(todayStart);
    const monthStart = startOfMonth();
    const nextMonthStart = nextMonth();
    const reminderWindowEnd = new Date(todayStart);
    reminderWindowEnd.setDate(reminderWindowEnd.getDate() + 6);
    const [
      studentCount,
      teacherCount,
      activeStudentCount,
      activeTeacherCount,
      feeTotals,
      salaryTotals,
      newEnquiries,
      recentPayments,
      todayFeeCollection,
      monthFeeCollection,
      monthOtherIncome,
      monthExpenses,
      monthPaidSalaries,
      overdueInstallments,
      dueInstallments,
      recentIncome,
      recentExpenses,
      recentSalaryPayments,
      recentAudit,
    ] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "teacher" }),
      User.countDocuments({ role: "student", isActive: true }),
      User.countDocuments({ role: "teacher", isActive: true }),
      FeeAccount.aggregate([
        {
          $group: {
            _id: null,
            payable: { $sum: "$payableAmount" },
            collected: { $sum: "$paidAmount" },
            outstanding: { $sum: "$outstandingAmount" },
          },
        },
      ]),
      SalaryRecord.aggregate([
        {
          $group: {
            _id: "$status",
            amount: { $sum: "$netAmount" },
            count: { $sum: 1 },
          },
        },
      ]),
      Enquiry.countDocuments({ status: "new" }),
      Payment.find({ status: "paid" })
        .populate("student", "name email admissionNumber")
        .sort({ paidAt: -1 })
        .limit(8)
        .lean(),
      Payment.aggregate([
        { $match: { status: "paid", paidAt: { $gte: todayStart, $lt: tomorrowStart } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Payment.aggregate([
        { $match: { status: "paid", paidAt: { $gte: monthStart, $lt: nextMonthStart } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Income.aggregate([
        { $match: { status: "received", receivedAt: { $gte: monthStart, $lt: nextMonthStart } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Expense.aggregate([
        { $match: { status: "recorded", expenseDate: { $gte: monthStart, $lt: nextMonthStart } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      SalaryRecord.aggregate([
        { $match: { status: "paid", paidAt: { $gte: monthStart, $lt: nextMonthStart } } },
        { $group: { _id: null, total: { $sum: "$netAmount" } } },
      ]),
      FeeAccount.aggregate([
        { $unwind: "$installments" },
        { $match: { "installments.status": "overdue" } },
        { $count: "total" },
      ]),
      FeeAccount.find({
        "installments.dueDate": { $gte: todayStart, $lt: reminderWindowEnd },
        "installments.status": { $in: ["pending", "partial", "overdue"] },
      })
        .populate("student", "name admissionNumber guardianPhone guardianEmail phone")
        .lean(),
      Income.find({ status: "received" }).sort({ receivedAt: -1 }).limit(6).lean(),
      Expense.find({ status: "recorded" }).sort({ expenseDate: -1 }).limit(6).lean(),
      SalaryRecord.find({ status: "paid" })
        .populate("teacher", "name employeeId")
        .sort({ paidAt: -1 })
        .limit(6)
        .lean(),
      AuditLog.find()
        .populate("actor", "name")
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
    ]);

    const salarySummary = Object.fromEntries(
      salaryTotals.map((item) => [item._id, { amount: item.amount, count: item.count }]),
    );

    const finance = {
      todayFeeCollection: sumAmount(todayFeeCollection),
      monthlyFeeCollection: sumAmount(monthFeeCollection),
      monthlyOtherIncome: sumAmount(monthOtherIncome),
      monthlyIncome: sumAmount(monthFeeCollection) + sumAmount(monthOtherIncome),
      monthlyExpenses: sumAmount(monthExpenses) + sumAmount(monthPaidSalaries),
      directExpenses: sumAmount(monthExpenses),
      paidSalaries: sumAmount(monthPaidSalaries),
      netBalance:
        sumAmount(monthFeeCollection) +
        sumAmount(monthOtherIncome) -
        sumAmount(monthExpenses) -
        sumAmount(monthPaidSalaries),
      overdueInstallments: Number(overdueInstallments?.[0]?.total || 0),
    };

    const dueSoon = dueInstallments.flatMap((account) =>
      (account.installments || [])
        .filter(
          (installment) =>
            ["pending", "partial", "overdue"].includes(installment.status) &&
            new Date(installment.dueDate) >= todayStart &&
            new Date(installment.dueDate) < reminderWindowEnd,
        )
        .map((installment) => ({
          _id: installment._id,
          feeAccountId: account._id,
          student: account.student,
          label: installment.label,
          dueDate: installment.dueDate,
          amount: Math.max(0, Number(installment.amount) - Number(installment.paidAmount)),
          status: installment.status,
        })),
    );

    const recentTransactions = [
      ...recentPayments.map((payment) => ({
        _id: `payment-${payment._id}`,
        type: "Fee payment",
        title: payment.student?.name || "Student fee payment",
        amount: payment.amount,
        direction: "in",
        method: payment.method,
        date: payment.paidAt,
      })),
      ...recentIncome.map((income) => ({
        _id: `income-${income._id}`,
        type: "Other income",
        title: income.description,
        amount: income.amount,
        direction: "in",
        method: income.paymentMethod,
        date: income.receivedAt,
      })),
      ...recentExpenses.map((expense) => ({
        _id: `expense-${expense._id}`,
        type: "Expense",
        title: expense.description,
        amount: expense.amount,
        direction: "out",
        method: expense.paymentMethod,
        date: expense.expenseDate,
      })),
      ...recentSalaryPayments.map((salary) => ({
        _id: `salary-${salary._id}`,
        type: "Salary paid",
        title: salary.teacher?.name || "Staff salary",
        amount: salary.netAmount,
        direction: "out",
        method: salary.paymentMethod,
        date: salary.paidAt,
      })),
    ]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 10);

    res.json({
      metrics: {
        studentCount,
        teacherCount,
        activeStudentCount,
        activeTeacherCount,
        fees: feeTotals[0] || { payable: 0, collected: 0, outstanding: 0 },
        salaries: {
          paid: salarySummary.paid || { amount: 0, count: 0 },
          pending: salarySummary.pending || { amount: 0, count: 0 },
        },
        newEnquiries,
        accounts: finance,
      },
      recentPayments,
      recentTransactions,
      dueSoon,
      recentAudit,
    });
  }),
);

router.get(
  "/users",
  asyncHandler(async (req, res) => {
    const role = String(req.query.role || "");
    const search = String(req.query.search || "").trim();
    const query = {
      role: role && ["student", "teacher", "accountant"].includes(role)
        ? role
        : { $in: req.user.role === "admin" ? ["accountant"] : ["student", "teacher"] },
    };

    if (req.user.role === "accountant" && role === "accountant") {
      return res.status(403).json({ message: "Accountant access is managed by the administrator." });
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { admissionNumber: { $regex: search, $options: "i" } },
        { employeeId: { $regex: search, $options: "i" } },
      ];
    }

    const users = await User.find(query).populate("batchRef", "name stream targetExam schedule").sort({ createdAt: -1 });
    res.json({ users: users.map(sanitizeUser) });
  }),
);

router.post(
  "/users",
  asyncHandler(async (req, res) => {
    const role = String(req.body?.role || "");
    const name = String(req.body?.name || "").trim();
    const email = normalizeEmail(req.body?.email);
    const password = String(req.body?.password || "") || createTemporaryPassword();

    if (!["student", "teacher", "accountant"].includes(role)) {
      return res.status(400).json({ message: "Role must be student, teacher or accountant." });
    }
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Only an administrator can create academy accounts." });
    }
    if (name.length < 2 || !isEmail(email) || password.length < 8) {
      return res.status(400).json({
        message: "Name, valid email, and a password of at least 8 characters are required.",
      });
    }
    if (await User.exists({ email })) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    let assignedBatch = null;
    if (role === "student" && req.body?.batchId) {
      assignedBatch = await Batch.findOne({ _id: req.body.batchId, isActive: true });
      if (!assignedBatch) return res.status(404).json({ message: "Selected batch was not found." });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      phone: String(req.body?.phone || "").trim(),
      isActive: req.body?.isActive !== false,
      mustChangePassword: Boolean(req.body?.mustChangePassword),
      admissionNumber:
        role === "student"
          ? String(req.body?.admissionNumber || "").trim() || makeAccountNumber(role)
          : "",
      employeeId:
        role === "teacher"
          ? String(req.body?.employeeId || "").trim() || makeAccountNumber(role)
          : "",
      course: role === "student" ? String(req.body?.course || "").trim() : "",
      batch: role === "student" ? assignedBatch?.name || String(req.body?.batch || "").trim() : "",
      batchRef: role === "student" ? assignedBatch?._id || null : null,
      address: role === "student" ? String(req.body?.address || "").trim() : "",
      schoolCollege: role === "student" ? String(req.body?.schoolCollege || "").trim() : "",
      standard: role === "student" ? String(req.body?.standard || "").trim() : "",
      stream: role === "student" ? assignedBatch?.stream || String(req.body?.stream || "") : "",
      targetExam: role === "student" ? assignedBatch?.targetExam || String(req.body?.targetExam || "") : "",
      rollNumber: role === "student" ? String(req.body?.rollNumber || "").trim() : "",
      admissionDate:
        role === "student" && req.body?.admissionDate ? new Date(req.body.admissionDate) : new Date(),
      guardianName:
        role === "student" ? String(req.body?.guardianName || "").trim() : "",
      guardianPhone:
        role === "student" ? String(req.body?.guardianPhone || "").trim() : "",
      guardianEmail:
        role === "student" ? normalizeEmail(req.body?.guardianEmail) : "",
      subjects: role === "teacher" ? normalizeSubjects(req.body?.subjects) : [],
      qualification:
        role === "teacher" ? String(req.body?.qualification || "").trim() : "",
      experienceYears:
        role === "teacher" ? Number(req.body?.experienceYears || 0) : 0,
      joiningDate:
        role === "teacher" && req.body?.joiningDate
          ? new Date(req.body.joiningDate)
          : null,
      monthlySalary:
        role === "teacher" ? Number(req.body?.monthlySalary || 0) : 0,
      designation:
        role === "teacher" ? String(req.body?.designation || "").trim() : "",
    });

    accountEmail(
      sendAccountCredentialsEmail({
        to: user.email,
        name: user.name,
        role: user.role,
        password,
      }),
    );

    return res.status(201).json({
      message: `${role.charAt(0).toUpperCase() + role.slice(1)} account created successfully.`,
      user: sanitizeUser(user),
      temporaryPassword: password,
    });
  }),
);

router.patch(
  "/users/:userId",
  asyncHandler(async (req, res) => {
    const user = await User.findOne({
      _id: req.params.userId,
      role: { $in: ["student", "teacher", "accountant"] },
    });
    if (!user) return res.status(404).json({ message: "Account was not found." });
    if (!canManageAccount(req.user, user)) {
      return res.status(403).json({ message: "You do not have permission to update this account." });
    }

    const commonFields = ["name", "phone"];
    const studentFields = [
      "admissionNumber",
      "course",
      "batch",
      "address",
      "schoolCollege",
      "standard",
      "stream",
      "targetExam",
      "rollNumber",
      "admissionDate",
      "guardianName",
      "guardianPhone",
      "guardianEmail",
    ];
    const teacherFields = [
      "employeeId",
      "qualification",
      "experienceYears",
      "joiningDate",
      "monthlySalary",
      "designation",
    ];

    for (const field of [
      ...commonFields,
      ...(user.role === "student" ? studentFields : teacherFields),
    ]) {
      if (req.body?.[field] !== undefined) {
        user[field] =
          ["experienceYears", "monthlySalary"].includes(field)
            ? Number(req.body[field] || 0)
            : field === "guardianEmail"
              ? normalizeEmail(req.body[field])
              : req.body[field];
      }
    }

    if (user.role === "teacher" && req.body?.subjects !== undefined) {
      user.subjects = normalizeSubjects(req.body.subjects);
    }

    if (user.role === "student" && req.body?.batchId !== undefined) {
      if (!req.body.batchId) {
        user.batchRef = null;
        user.batch = "";
      } else {
        const batch = await Batch.findOne({ _id: req.body.batchId, isActive: true });
        if (!batch) return res.status(404).json({ message: "Selected batch was not found." });
        user.batchRef = batch._id;
        user.batch = batch.name;
        user.stream = batch.stream;
        user.targetExam = batch.targetExam;
      }
    }

    if (req.body?.email !== undefined) {
      const email = normalizeEmail(req.body.email);
      if (!isEmail(email)) {
        return res.status(400).json({ message: "Please enter a valid email." });
      }
      const duplicate = await User.exists({ email, _id: { $ne: user._id } });
      if (duplicate) {
        return res.status(409).json({ message: "Another account uses this email." });
      }
      user.email = email;
    }

    await user.save();
    return res.json({ message: "Account updated successfully.", user: sanitizeUser(user) });
  }),
);

router.patch(
  "/users/:userId/status",
  asyncHandler(async (req, res) => {
    const user = await User.findOne({
      _id: req.params.userId,
      role: { $in: ["student", "teacher", "accountant"] },
    });
    if (!user) return res.status(404).json({ message: "Account was not found." });
    if (!canManageAccount(req.user, user)) {
      return res.status(403).json({ message: "You do not have permission to update this account." });
    }

    user.isActive = Boolean(req.body?.isActive);
    await user.save();

    accountEmail(
      sendAccountStatusEmail({
        to: user.email,
        name: user.name,
        isActive: user.isActive,
      }),
    );

    return res.json({
      message: `Account ${user.isActive ? "activated" : "deactivated"} successfully.`,
      user: sanitizeUser(user),
    });
  }),
);

router.patch(
  "/users/:userId/password",
  asyncHandler(async (req, res) => {
    const password = String(req.body?.password || "") || createTemporaryPassword();
    if (password.length < 8) {
      return res.status(400).json({ message: "Password must contain at least 8 characters." });
    }

    const user = await User.findOne({
      _id: req.params.userId,
      role: { $in: ["student", "teacher", "accountant"] },
    }).select("+password");
    if (!user) return res.status(404).json({ message: "Account was not found." });
    if (!canManageAccount(req.user, user)) {
      return res.status(403).json({ message: "You do not have permission to reset this password." });
    }

    user.password = password;
    user.mustChangePassword = Boolean(req.body?.mustChangePassword);
    await user.save();

    accountEmail(
      sendAccountCredentialsEmail({
        to: user.email,
        name: user.name,
        role: user.role,
        password,
      }),
    );

    return res.json({
      message: "Password reset successfully.",
      temporaryPassword: password,
    });
  }),
);

router.delete(
  "/users/:userId",
  asyncHandler(async (req, res) => {
    const user = await User.findOne({
      _id: req.params.userId,
      role: { $in: ["student", "teacher", "accountant"] },
    });
    if (!user) return res.status(404).json({ message: "Account was not found." });
    if (!canManageAccount(req.user, user)) {
      return res.status(403).json({ message: "You do not have permission to delete this account." });
    }

    if (user.role === "student") {
      const accounts = await FeeAccount.find({ student: user._id }).select("_id");
      const accountIds = accounts.map((account) => account._id);
      await Promise.all([
        Payment.deleteMany({ student: user._id }),
        FeeAccount.deleteMany({ student: user._id }),
        accountIds.length
          ? Payment.deleteMany({ feeAccount: { $in: accountIds } })
          : Promise.resolve(),
      ]);
    } else {
      await Promise.all([
        SalaryRecord.deleteMany({ teacher: user._id }),
        Batch.updateMany(
          { "teacherAssignments.teacher": user._id },
          { $pull: { teacherAssignments: { teacher: user._id } } },
        ),
      ]);
    }

    await user.deleteOne();
    return res.json({ message: `${user.role} account deleted successfully.` });
  }),
);

const normalizeBatchAssignments = async (assignments) => {
  const normalized = Array.isArray(assignments)
    ? assignments
        .map((assignment) => ({
          teacher: String(assignment?.teacherId || assignment?.teacher || ""),
          subject: String(assignment?.subject || "").trim(),
        }))
        .filter((assignment) => assignment.teacher && assignment.subject)
    : [];
  const teacherIds = [...new Set(normalized.map((assignment) => assignment.teacher))];
  const teachers = await User.find({ _id: { $in: teacherIds }, role: "teacher", isActive: true })
    .select("_id subjects")
    .lean();
  if (teachers.length !== teacherIds.length) {
    throw new Error("Every assigned teacher must be an active teacher account.");
  }
  const teacherById = new Map(teachers.map((teacher) => [teacher._id.toString(), teacher]));
  for (const assignment of normalized) {
    const teacher = teacherById.get(assignment.teacher);
    if (teacher.subjects?.length && !teacher.subjects.includes(assignment.subject)) {
      throw new Error(`${assignment.subject} is not listed as a subject for the selected teacher.`);
    }
  }
  return normalized;
};

router.get(
  "/batches",
  asyncHandler(async (_req, res) => {
    const batches = await Batch.find()
      .populate("teacherAssignments.teacher", "name employeeId subjects isActive")
      .sort({ stream: 1, targetExam: 1, name: 1 })
      .lean();
    const studentCounts = await User.aggregate([
      { $match: { role: "student", batchRef: { $ne: null } } },
      { $group: { _id: "$batchRef", count: { $sum: 1 } } },
    ]);
    const countByBatch = new Map(studentCounts.map((item) => [item._id.toString(), item.count]));
    res.json({
      batches: batches.map((batch) => ({ ...batch, studentCount: countByBatch.get(batch._id.toString()) || 0 })),
    });
  }),
);

router.post(
  "/batches",
  asyncHandler(async (req, res) => {
    const name = String(req.body?.name || "").trim();
    const stream = String(req.body?.stream || "");
    const targetExam = String(req.body?.targetExam || "");
    if (!name || !["PCB", "PCM"].includes(stream) || !["NEET", "JEE", "CET"].includes(targetExam)) {
      return res.status(400).json({ message: "Batch name, stream and target exam are required." });
    }
    let teacherAssignments;
    try { teacherAssignments = await normalizeBatchAssignments(req.body?.teacherAssignments); }
    catch (error) { return res.status(400).json({ message: error.message }); }
    const batch = await Batch.create({
      name,
      stream,
      targetExam,
      schedule: String(req.body?.schedule || "").trim(),
      capacity: Number(req.body?.capacity || 60),
      classroom: String(req.body?.classroom || "").trim(),
      teacherAssignments,
      createdBy: req.user._id,
      updatedBy: req.user._id,
    });
    res.status(201).json({ message: "Batch created successfully.", batch });
  }),
);

router.patch(
  "/batches/:batchId",
  asyncHandler(async (req, res) => {
    const batch = await Batch.findById(req.params.batchId);
    if (!batch) return res.status(404).json({ message: "Batch was not found." });
    for (const field of ["name", "stream", "targetExam", "schedule", "capacity", "classroom", "isActive"]) {
      if (req.body?.[field] !== undefined) batch[field] = req.body[field];
    }
    if (req.body?.teacherAssignments !== undefined) {
      try { batch.teacherAssignments = await normalizeBatchAssignments(req.body.teacherAssignments); }
      catch (error) { return res.status(400).json({ message: error.message }); }
    }
    batch.updatedBy = req.user._id;
    await batch.save();
    await User.updateMany(
      { role: "student", batchRef: batch._id },
      { batch: batch.name, stream: batch.stream, targetExam: batch.targetExam },
    );
    res.json({ message: "Batch updated successfully.", batch });
  }),
);

router.get(
  "/batches/:batchId/students",
  asyncHandler(async (req, res) => {
    const students = await User.find({ role: "student", batchRef: req.params.batchId })
      .sort({ rollNumber: 1, name: 1 });
    res.json({ students: students.map(sanitizeUser) });
  }),
);

router.delete(
  "/batches/:batchId",
  asyncHandler(async (req, res) => {
    const batch = await Batch.findById(req.params.batchId);
    if (!batch) return res.status(404).json({ message: "Batch was not found." });
    const studentsAssigned = await User.countDocuments({ role: "student", batchRef: batch._id });
    if (studentsAssigned) {
      return res.status(409).json({ message: "Transfer or unassign students before deleting this batch." });
    }
    await batch.deleteOne();
    res.json({ message: "Batch deleted successfully." });
  }),
);

router.get(
  "/fees",
  asyncHandler(async (_req, res) => {
    const accounts = await FeeAccount.find()
      .populate("student", "name email phone admissionNumber course batch guardianName guardianPhone guardianEmail isActive")
      .sort({ updatedAt: -1 });

    for (const account of accounts) refreshFeeAccount(account);
    await Promise.all(accounts.filter((account) => account.isModified()).map((account) => account.save()));

    res.json({ accounts });
  }),
);

router.post(
  "/fees",
  asyncHandler(async (req, res) => {
    const student = await User.findOne({
      _id: req.body?.studentId,
      role: "student",
    });
    if (!student) return res.status(404).json({ message: "Student was not found." });

    const baseFee = Number(req.body?.baseFee || 0);
    const discount = Number(req.body?.discount || 0);
    const payableAmount = Math.max(0, baseFee - discount);
    const paymentPlan = req.body?.paymentPlan === "emi" ? "emi" : "one_time";
    const firstDueDate = req.body?.firstDueDate
      ? new Date(req.body.firstDueDate)
      : new Date();

    if (baseFee <= 0 || discount < 0 || discount > baseFee) {
      return res.status(400).json({ message: "Enter a valid fee and discount." });
    }

    const existing = await FeeAccount.findOne({ student: student._id });
    if (existing?.paidAmount > 0) {
      return res.status(409).json({
        message: "This fee account already has payments and cannot be replaced.",
      });
    }

    const installments = createInstallmentSchedule({
      payableAmount,
      installmentCount: req.body?.installmentCount,
      firstDueDate,
      paymentPlan,
      installments: req.body?.installments,
    });

    const account = existing || new FeeAccount({ student: student._id });
    account.academicYear = String(req.body?.academicYear || "").trim() || "2026-27";
    account.course = String(req.body?.course || student.course || "").trim();
    account.baseFee = baseFee;
    account.discount = discount;
    account.payableAmount = payableAmount;
    account.paidAmount = 0;
    account.outstandingAmount = payableAmount;
    account.paymentPlan = paymentPlan;
    account.status = "pending";
    account.installments = installments;
    account.notes = String(req.body?.notes || "").trim();
    account.createdBy ||= req.user._id;
    account.updatedBy = req.user._id;
    await account.save();
    createAuditLog({
      actor: req.user._id,
      entityType: "fee_plan",
      entityId: account._id,
      action: existing ? "updated" : "created",
      summary: `${student.name}'s ${account.installments.length}-part fee plan was ${existing ? "updated" : "created"}.`,
      metadata: { payableAmount, academicYear: account.academicYear },
    });

    res.status(existing ? 200 : 201).json({
      message: "Student fee plan saved successfully.",
      account: await account.populate(
        "student",
        "name email phone admissionNumber course batch guardianName guardianPhone guardianEmail isActive",
      ),
    });
  }),
);

router.post(
  "/fees/:feeAccountId/payments",
  asyncHandler(async (req, res) => {
    const account = await FeeAccount.findById(req.params.feeAccountId).populate(
      "student",
      "name email",
    );
    if (!account) return res.status(404).json({ message: "Fee account was not found." });

    const amount = Number(req.body?.amount || 0);
    const method = String(req.body?.method || "cash");
    if (!validPaymentMethod(method)) {
      return res.status(400).json({ message: "Invalid offline payment method." });
    }

    const paymentDate = req.body?.paymentDate ? new Date(req.body.paymentDate) : new Date();
    if (Number.isNaN(paymentDate.getTime())) {
      return res.status(400).json({ message: "Enter a valid payment date." });
    }

    let proof;
    try {
      proof = safeProof(req.body?.proof);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }

    try {
      applyPayment(account, amount, req.body?.installmentId);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }

    await account.save();
    const receipt = receiptNumber();
    const payment = await Payment.create({
      student: account.student._id,
      feeAccount: account._id,
      installmentId: req.body?.installmentId || null,
      amount,
      status: "paid",
      method,
      receiptNumber: receipt,
      transactionReference: String(req.body?.transactionReference || "").trim(),
      paidAt: paymentDate,
      paymentDate,
      recordedBy: req.user._id,
      proof,
      notes: String(req.body?.notes || "").trim(),
    });

    createAuditLog({
      actor: req.user._id,
      entityType: "payment",
      entityId: payment._id,
      action: "recorded",
      summary: `${currencyText(amount)} fee payment was recorded for ${account.student.name}.`,
      metadata: { feeAccount: account._id, method, receiptNumber: receipt },
    });

    accountEmail(
      sendPaymentReceiptEmail({
        to: account.student.email,
        name: account.student.name,
        amount,
        receiptNumber: receipt,
        method,
      }),
    );

    return res.status(201).json({
      message: "Payment recorded successfully.",
      payment,
      account,
    });
  }),
);

router.post(
  "/fees/:feeAccountId/remind",
  asyncHandler(async (req, res) => {
    const account = await FeeAccount.findById(req.params.feeAccountId).populate(
      "student",
      "name email",
    );
    if (!account) return res.status(404).json({ message: "Fee account was not found." });

    const installment = req.body?.installmentId
      ? account.installments.id(req.body.installmentId)
      : account.installments.find((item) => item.status !== "paid");

    if (!installment) {
      return res.status(400).json({ message: "No pending installment was found." });
    }

    await sendFeeReminderEmail({
      to: account.student.email,
      name: account.student.name,
      amount: Math.max(0, installment.amount - installment.paidAmount),
      dueDate: installment.dueDate,
      label: installment.label,
    });

    return res.json({ message: "Fee reminder sent successfully." });
  }),
);

router.get(
  "/payments",
  asyncHandler(async (req, res) => {
    const query = {};
    if (req.query.feeAccountId) query.feeAccount = req.query.feeAccountId;
    if (req.query.status) query.status = req.query.status;
    const payments = await Payment.find(query)
      .populate("student", "name email admissionNumber course batch")
      .populate("recordedBy", "name")
      .sort({ createdAt: -1 })
      .limit(250)
      .lean();
    res.json({ payments });
  }),
);

router.patch(
  "/payments/:paymentId/cancel",
  asyncHandler(async (req, res) => {
    const payment = await Payment.findById(req.params.paymentId);
    if (!payment) return res.status(404).json({ message: "Payment was not found." });
    if (payment.status !== "paid") {
      return res.status(400).json({ message: "Only completed payments can be cancelled." });
    }

    const latestPayment = await Payment.findOne({
      feeAccount: payment.feeAccount,
      status: "paid",
    }).sort({ paidAt: -1, createdAt: -1 });
    if (!latestPayment || latestPayment._id.toString() !== payment._id.toString()) {
      return res.status(409).json({
        message: "Only the latest payment for a student can be cancelled. Cancel newer payments first.",
      });
    }

    const account = await FeeAccount.findById(payment.feeAccount);
    if (!account) return res.status(404).json({ message: "Fee account was not found." });
    try {
      reversePayment(account, payment.amount, payment.installmentId);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }

    payment.status = "cancelled";
    payment.cancelledAt = new Date();
    payment.cancelledBy = req.user._id;
    payment.cancellationReason = String(req.body?.reason || "").trim();
    await Promise.all([account.save(), payment.save()]);
    createAuditLog({
      actor: req.user._id,
      entityType: "payment",
      entityId: payment._id,
      action: "cancelled",
      summary: `${currencyText(payment.amount)} payment was cancelled.`,
      metadata: { receiptNumber: payment.receiptNumber, reason: payment.cancellationReason },
    });
    res.json({ message: "Payment cancelled and fee balance reversed.", payment, account });
  }),
);

router.get(
  "/expenses",
  asyncHandler(async (_req, res) => {
    const expenses = await Expense.find()
      .populate("createdBy", "name")
      .sort({ expenseDate: -1, createdAt: -1 })
      .limit(500)
      .lean();
    res.json({ expenses });
  }),
);

router.post(
  "/expenses",
  asyncHandler(async (req, res) => {
    const category = String(req.body?.category || "other");
    const description = String(req.body?.description || "").trim();
    const amount = Number(req.body?.amount || 0);
    const paymentMethod = String(req.body?.paymentMethod || "cash");
    const expenseDate = req.body?.expenseDate ? new Date(req.body.expenseDate) : new Date();

    if (!description || amount <= 0 || !validPaymentMethod(paymentMethod) || Number.isNaN(expenseDate.getTime())) {
      return res.status(400).json({ message: "Enter valid expense details." });
    }
    if (![
      "rent", "electricity", "internet", "staff_salary", "marketing", "stationery",
      "maintenance", "software", "other",
    ].includes(category)) {
      return res.status(400).json({ message: "Select a valid expense category." });
    }

    let receipt;
    try {
      receipt = safeProof(req.body?.receipt);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }

    const expense = await Expense.create({
      category,
      description,
      amount,
      paymentMethod,
      referenceNumber: String(req.body?.referenceNumber || "").trim(),
      expenseDate,
      receipt,
      notes: String(req.body?.notes || "").trim(),
      createdBy: req.user._id,
      updatedBy: req.user._id,
    });
    createAuditLog({
      actor: req.user._id,
      entityType: "expense",
      entityId: expense._id,
      action: "recorded",
      summary: `${currencyText(amount)} ${category} expense was recorded.`,
      metadata: { paymentMethod, referenceNumber: expense.referenceNumber },
    });
    res.status(201).json({ message: "Expense recorded successfully.", expense });
  }),
);

router.patch(
  "/expenses/:expenseId/cancel",
  asyncHandler(async (req, res) => {
    const expense = await Expense.findById(req.params.expenseId);
    if (!expense) return res.status(404).json({ message: "Expense was not found." });
    if (expense.status === "cancelled") {
      return res.status(400).json({ message: "This expense is already cancelled." });
    }
    expense.status = "cancelled";
    expense.cancelledAt = new Date();
    expense.cancellationReason = String(req.body?.reason || "").trim();
    expense.updatedBy = req.user._id;
    await expense.save();
    createAuditLog({
      actor: req.user._id,
      entityType: "expense",
      entityId: expense._id,
      action: "cancelled",
      summary: `${currencyText(expense.amount)} expense was cancelled.`,
      metadata: { reason: expense.cancellationReason },
    });
    res.json({ message: "Expense cancelled. The record remains in the audit trail.", expense });
  }),
);

router.get(
  "/income",
  asyncHandler(async (_req, res) => {
    const income = await Income.find()
      .populate("createdBy", "name")
      .sort({ receivedAt: -1, createdAt: -1 })
      .limit(500)
      .lean();
    res.json({ income });
  }),
);

router.post(
  "/income",
  asyncHandler(async (req, res) => {
    const category = String(req.body?.category || "other");
    const description = String(req.body?.description || "").trim();
    const amount = Number(req.body?.amount || 0);
    const paymentMethod = String(req.body?.paymentMethod || "cash");
    const receivedAt = req.body?.receivedAt ? new Date(req.body.receivedAt) : new Date();

    if (!description || amount <= 0 || !validPaymentMethod(paymentMethod) || Number.isNaN(receivedAt.getTime())) {
      return res.status(400).json({ message: "Enter valid income details." });
    }
    if (!["admission_charge", "exam_fee", "study_material", "workshop", "certification", "other"].includes(category)) {
      return res.status(400).json({ message: "Select a valid income category." });
    }

    const income = await Income.create({
      category,
      description,
      amount,
      paymentMethod,
      referenceNumber: String(req.body?.referenceNumber || "").trim(),
      receiptNumber: String(req.body?.receiptNumber || "").trim(),
      receivedAt,
      notes: String(req.body?.notes || "").trim(),
      createdBy: req.user._id,
      updatedBy: req.user._id,
    });
    createAuditLog({
      actor: req.user._id,
      entityType: "income",
      entityId: income._id,
      action: "recorded",
      summary: `${currencyText(amount)} other income was recorded.`,
      metadata: { category, paymentMethod, referenceNumber: income.referenceNumber },
    });
    res.status(201).json({ message: "Income recorded successfully.", income });
  }),
);

router.patch(
  "/income/:incomeId/cancel",
  asyncHandler(async (req, res) => {
    const income = await Income.findById(req.params.incomeId);
    if (!income) return res.status(404).json({ message: "Income entry was not found." });
    if (income.status === "cancelled") {
      return res.status(400).json({ message: "This income entry is already cancelled." });
    }
    income.status = "cancelled";
    income.cancelledAt = new Date();
    income.cancellationReason = String(req.body?.reason || "").trim();
    income.updatedBy = req.user._id;
    await income.save();
    createAuditLog({
      actor: req.user._id,
      entityType: "income",
      entityId: income._id,
      action: "cancelled",
      summary: `${currencyText(income.amount)} income was cancelled.`,
      metadata: { reason: income.cancellationReason },
    });
    res.json({ message: "Income entry cancelled. The record remains in the audit trail.", income });
  }),
);

router.get(
  "/salaries",
  asyncHandler(async (_req, res) => {
    const records = await SalaryRecord.find()
      .populate("teacher", "name email employeeId subjects isActive")
      .sort({ month: -1, createdAt: -1 });
    res.json({ records });
  }),
);

router.post(
  "/salaries",
  asyncHandler(async (req, res) => {
    const teacher = await User.findOne({
      _id: req.body?.teacherId,
      role: "teacher",
    });
    if (!teacher) return res.status(404).json({ message: "Teacher was not found." });

    const month = String(req.body?.month || "");
    const grossAmount = Number(req.body?.grossAmount ?? teacher.monthlySalary ?? 0);
    const deductions = Number(req.body?.deductions || 0);
    const attendanceDeduction = Number(req.body?.attendanceDeduction || 0);
    const bonus = Number(req.body?.bonus || 0);
    const advanceSalary = Number(req.body?.advanceSalary || 0);
    const netAmount = Math.max(
      0,
      grossAmount + bonus - deductions - attendanceDeduction - advanceSalary,
    );
    const status = req.body?.status === "paid" ? "paid" : "pending";
    const dueDate = req.body?.dueDate ? new Date(req.body.dueDate) : defaultSalaryDueDate(month);

    if (
      !/^\d{4}-(0[1-9]|1[0-2])$/.test(month) ||
      grossAmount < 0 ||
      deductions < 0 ||
      attendanceDeduction < 0 ||
      bonus < 0 ||
      advanceSalary < 0 ||
      Number.isNaN(dueDate.getTime())
    ) {
      return res.status(400).json({ message: "Valid month and salary amounts are required." });
    }

    const record = await SalaryRecord.findOneAndUpdate(
      { teacher: teacher._id, month },
      {
        teacher: teacher._id,
        month,
        grossAmount,
        deductions,
        attendanceDeduction,
        bonus,
        advanceSalary,
        netAmount,
        status,
        dueDate,
        paymentMethod: String(req.body?.paymentMethod || "bank_transfer"),
        transactionReference: String(req.body?.transactionReference || "").trim(),
        paidAt: status === "paid" ? new Date(req.body?.paidAt || Date.now()) : null,
        notes: String(req.body?.notes || "").trim(),
        $setOnInsert: { createdBy: req.user._id },
        updatedBy: req.user._id,
      },
      { new: true, upsert: true, runValidators: true },
    ).populate("teacher", "name email employeeId subjects isActive");

    accountEmail(
      sendSalaryUpdateEmail({
        to: teacher.email,
        name: teacher.name,
        month,
        amount: netAmount,
        status,
      }),
    );

    createAuditLog({
      actor: req.user._id,
      entityType: "salary",
      entityId: record._id,
      action: "saved",
      summary: `${teacher.name}'s ${month} salary record was saved.`,
      metadata: { netAmount, status, dueDate },
    });

    return res.status(201).json({ message: "Salary record saved successfully.", record });
  }),
);

router.patch(
  "/salaries/:salaryId",
  asyncHandler(async (req, res) => {
    const record = await SalaryRecord.findById(req.params.salaryId).populate(
      "teacher",
      "name email employeeId subjects isActive",
    );
    if (!record) return res.status(404).json({ message: "Salary record was not found." });

    for (const field of [
      "grossAmount",
      "deductions",
      "attendanceDeduction",
      "bonus",
      "advanceSalary",
      "paymentMethod",
      "transactionReference",
      "notes",
      "dueDate",
    ]) {
      if (req.body?.[field] !== undefined) record[field] = req.body[field];
    }
    if (req.body?.status !== undefined) {
      record.status = ["paid", "cancelled"].includes(req.body.status)
        ? req.body.status
        : "pending";
      record.paidAt = record.status === "paid" ? new Date(req.body?.paidAt || Date.now()) : null;
      if (record.status === "cancelled") {
        record.cancelledAt = new Date();
        record.cancellationReason = String(req.body?.cancellationReason || "").trim();
      }
    }
    record.netAmount = Math.max(
      0,
      Number(record.grossAmount) +
        Number(record.bonus || 0) -
        Number(record.deductions || 0) -
        Number(record.attendanceDeduction || 0) -
        Number(record.advanceSalary || 0),
    );
    record.updatedBy = req.user._id;
    await record.save();

    accountEmail(
      sendSalaryUpdateEmail({
        to: record.teacher.email,
        name: record.teacher.name,
        month: record.month,
        amount: record.netAmount,
        status: record.status,
      }),
    );

    createAuditLog({
      actor: req.user._id,
      entityType: "salary",
      entityId: record._id,
      action: record.status === "cancelled" ? "cancelled" : "updated",
      summary: `${record.month} salary record for ${record.teacher.name} was ${record.status === "cancelled" ? "cancelled" : "updated"}.`,
      metadata: { netAmount: record.netAmount, status: record.status },
    });

    return res.json({ message: "Salary record updated successfully.", record });
  }),
);

router.delete(
  "/salaries/:salaryId",
  asyncHandler(async (req, res) => {
    const record = await SalaryRecord.findById(req.params.salaryId);
    if (!record) return res.status(404).json({ message: "Salary record was not found." });
    record.status = "cancelled";
    record.cancelledAt = new Date();
    record.cancellationReason = String(req.body?.reason || "").trim();
    record.updatedBy = req.user._id;
    await record.save();
    createAuditLog({
      actor: req.user._id,
      entityType: "salary",
      entityId: record._id,
      action: "cancelled",
      summary: `${record.month} salary record was cancelled.`,
      metadata: { reason: record.cancellationReason },
    });
    return res.json({ message: "Salary record cancelled. It remains in the audit trail.", record });
  }),
);

router.get(
  "/enquiries",
  asyncHandler(async (_req, res) => {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 }).limit(250);
    res.json({ enquiries });
  }),
);

router.patch(
  "/enquiries/:enquiryId",
  asyncHandler(async (req, res) => {
    const enquiry = await Enquiry.findById(req.params.enquiryId);
    if (!enquiry) return res.status(404).json({ message: "Enquiry was not found." });

    if (["new", "contacted", "closed"].includes(req.body?.status)) {
      enquiry.status = req.body.status;
    }
    if (req.body?.adminNotes !== undefined) {
      enquiry.adminNotes = String(req.body.adminNotes || "").trim();
    }
    await enquiry.save();
    res.json({ message: "Enquiry updated successfully.", enquiry });
  }),
);

export default router;
