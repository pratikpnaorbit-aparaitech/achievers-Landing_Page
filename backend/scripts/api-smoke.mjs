import "../src/config/env.js";

import mongoose from "mongoose";

import { connectToDatabase } from "../src/database/mongo.js";
import Question from "../src/models/Question.js";
import Test from "../src/models/Test.js";
import TestImport from "../src/models/TestImport.js";
import TestResult from "../src/models/TestResult.js";

const baseUrl = `http://127.0.0.1:${process.env.PORT || 5001}/api`;
const unique = Date.now();
const password = "TestAccount@2468";
let adminToken = "";
let accessToken = "";
let accountantId = "";
let studentId = "";
let teacherId = "";
let batchId = "";
let testId = "";
let questionIds = [];
let importId = "";

const request = async (path, options = {}) => {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`${options.method || "GET"} ${path}: ${data.message || response.status}`);
  }
  return { response, data };
};

const login = async (email, loginPassword) => {
  const response = await fetch(`${baseUrl}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: loginPassword }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`Login failed: ${data.message || response.status}`);
  return data;
};

const cleanup = async () => {
  if (testId) await TestResult.deleteMany({ test: testId }).catch(() => {});
  if (testId) await Test.deleteOne({ _id: testId }).catch(() => {});
  if (questionIds.length) await Question.deleteMany({ _id: { $in: questionIds } }).catch(() => {});
  if (importId) await TestImport.deleteOne({ _id: importId }).catch(() => {});
  for (const id of [studentId, teacherId]) {
    if (!id || !adminToken) continue;
    await fetch(`${baseUrl}/admin/users/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken}` },
    }).catch(() => {});
  }
  if (accountantId && adminToken) {
    await fetch(`${baseUrl}/admin/users/${accountantId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken}` },
    }).catch(() => {});
  }
  if (batchId && adminToken) {
    await fetch(`${baseUrl}/admin/batches/${batchId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken}` },
    }).catch(() => {});
  }
};

try {
  await connectToDatabase();
  const health = await request("/health");
  if (health.data.database?.databaseName !== "achievers_academy") {
    throw new Error("Smoke test is not connected to the isolated academy database.");
  }

  const admin = await login(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD);
  if (admin.user?.role !== "admin") throw new Error("Admin role was not returned.");
  adminToken = admin.token;
  accessToken = adminToken;

  const accountant = await request("/admin/users", {
    method: "POST",
    body: JSON.stringify({
      role: "accountant",
      name: "Smoke Test Accountant",
      email: `accountant-${unique}@invalid.example`,
      password,
    }),
  });
  accountantId = accountant.data.user.id;

  const student = await request("/admin/users", {
    method: "POST",
    body: JSON.stringify({
      role: "student",
      name: "Smoke Test Student",
      email: `student-${unique}@invalid.example`,
      phone: "9000000001",
      password,
      course: "NEET",
      batch: "Test",
    }),
  });
  studentId = student.data.user.id;

  const teacher = await request("/admin/users", {
    method: "POST",
    body: JSON.stringify({
      role: "teacher",
      name: "Smoke Test Teacher",
      email: `teacher-${unique}@invalid.example`,
      phone: "9000000002",
      password,
      subjects: ["Biology"],
      qualification: "M.Sc.",
      experienceYears: 5,
      monthlySalary: 30000,
    }),
  });
  teacherId = teacher.data.user.id;

  const studentLogin = await login(student.data.user.email, password);
  const teacherLogin = await login(teacher.data.user.email, password);

  accessToken = adminToken;
  const batch = await request("/admin/batches", {
    method: "POST",
    body: JSON.stringify({
      name: `Smoke PCB NEET ${unique}`,
      stream: "PCB",
      targetExam: "NEET",
      schedule: "7 AM - 10 AM",
      teacherAssignments: [{ teacherId, subject: "Biology" }],
    }),
  });
  batchId = batch.data.batch._id;
  await request(`/admin/users/${studentId}`, {
    method: "PATCH",
    body: JSON.stringify({ batchId }),
  });

  await request(`/admin/users/${studentId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ isActive: false }),
  });
  const inactiveResponse = await fetch(`${baseUrl}/student/dashboard`, {
    headers: { Authorization: `Bearer ${studentLogin.token}` },
  });
  if (inactiveResponse.status !== 403) {
    throw new Error("Inactive student access was not blocked.");
  }
  await request(`/admin/users/${studentId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ isActive: true }),
  });

  const accountantLogin = await login(accountant.data.user.email, password);
  if (accountantLogin.user?.role !== "accountant") {
    throw new Error("Accountant role was not returned.");
  }
  accessToken = accountantLogin.token;

  const fee = await request("/admin/fees", {
    method: "POST",
    body: JSON.stringify({
      studentId,
      academicYear: "2026-27",
      course: "NEET",
      baseFee: 100000,
      discount: 10000,
      paymentPlan: "emi",
      installmentCount: 3,
      firstDueDate: new Date().toISOString().slice(0, 10),
    }),
  });
  if (fee.data.account.installments.length !== 3) {
    throw new Error("EMI installment schedule was not generated.");
  }

  await request(`/admin/fees/${fee.data.account._id}/payments`, {
    method: "POST",
    body: JSON.stringify({ amount: 30000, method: "cash" }),
  });

  await request("/admin/salaries", {
    method: "POST",
    body: JSON.stringify({
      teacherId,
      month: new Date().toISOString().slice(0, 7),
      grossAmount: 30000,
      deductions: 1000,
      status: "paid",
      paymentMethod: "bank_transfer",
    }),
  });

  const studentDashboard = await fetch(`${baseUrl}/student/dashboard`, {
    headers: { Authorization: `Bearer ${studentLogin.token}` },
  }).then((response) => response.json());
  const teacherDashboard = await fetch(`${baseUrl}/teacher/dashboard`, {
    headers: { Authorization: `Bearer ${teacherLogin.token}` },
  }).then((response) => response.json());

  if (studentDashboard.account?.paidAmount !== 30000) {
    throw new Error("Student fee payment was not reflected.");
  }
  if (teacherDashboard.summary?.paid !== 29000) {
    throw new Error("Teacher paid salary summary was not reflected.");
  }

  accessToken = teacherLogin.token;
  const scan = await request("/teacher/smart-scans", {
    method: "POST",
    body: JSON.stringify({
      sourceName: "Smoke Biology MCQ",
      subject: "Biology",
      chapter: "Cell",
      text: "1. Which organelle contains genetic material?\nA) Ribosome\nB) Nucleus\nC) Cell wall\nD) Vacuole\nAnswer: B",
    }),
  });
  importId = scan.data.draft._id;
  if (scan.data.draft.questions.length !== 1) throw new Error("Smart text scan did not detect the expected question.");
  const committed = await request(`/teacher/smart-scans/${importId}/commit`, {
    method: "POST",
    body: JSON.stringify({ questions: scan.data.draft.questions }),
  });
  questionIds = committed.data.questions.map((question) => question._id);
  const createdTest = await request("/teacher/tests", {
    method: "POST",
    body: JSON.stringify({
      name: "Smoke Biology Test",
      batchId,
      subject: "Biology",
      chapter: "Cell",
      examDate: new Date().toISOString(),
      durationMinutes: 30,
      negativeMarking: 0.25,
      questionIds,
      publish: true,
    }),
  });
  testId = createdTest.data.test._id;
  if (createdTest.data.test.status !== "published") throw new Error("Reviewed questions could not be published as a test.");

  accessToken = studentLogin.token;
  const studentTests = await request("/student/tests");
  if (!studentTests.data.tests.some((test) => test._id === testId)) throw new Error("Published test was not limited to the assigned student batch.");
  const openedTest = await request(`/student/tests/${testId}`);
  if (openedTest.data.test.questions[0].correctAnswer) throw new Error("Student test API exposed the answer key.");
  const submittedTest = await request(`/student/tests/${testId}/submit`, {
    method: "POST",
    body: JSON.stringify({ answers: [{ questionId: questionIds[0], selectedAnswer: "B" }] }),
  });
  if (submittedTest.data.result.score !== 1 || submittedTest.data.result.correctAnswers !== 1) {
    throw new Error("Student test scoring was not correct.");
  }

  console.log(
    JSON.stringify({
      database: health.data.database.databaseName,
      adminLogin: "ok",
      accountantAccess: "ok",
      studentAccountLifecycle: "ok",
      teacherAccountLifecycle: "ok",
      inactiveAccessBlocked: "ok",
      emiAndOfflinePayment: "ok",
      salaryManagement: "ok",
      smartQuestionReview: "ok",
      assignedOnlineTestAndScoring: "ok",
    }),
  );
} finally {
  await cleanup();
  await mongoose.disconnect();
}
