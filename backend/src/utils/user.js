import { randomBytes } from "node:crypto";

export const sanitizeUser = (user) => ({
  id: user._id?.toString?.() || user.id,
  name: user.name,
  email: user.email,
  phone: user.phone || "",
  role: user.role,
  isActive: Boolean(user.isActive),
  mustChangePassword: Boolean(user.mustChangePassword),
  admissionNumber: user.admissionNumber || "",
  employeeId: user.employeeId || "",
  course: user.course || "",
  batch: user.batch || "",
  batchId: user.batchRef?._id?.toString?.() || user.batchRef?.toString?.() || "",
  address: user.address || "",
  schoolCollege: user.schoolCollege || "",
  standard: user.standard || "",
  stream: user.stream || "",
  targetExam: user.targetExam || "",
  rollNumber: user.rollNumber || "",
  admissionDate: user.admissionDate || null,
  guardianName: user.guardianName || "",
  guardianPhone: user.guardianPhone || "",
  guardianEmail: user.guardianEmail || "",
  subjects: user.subjects || [],
  qualification: user.qualification || "",
  experienceYears: Number(user.experienceYears || 0),
  joiningDate: user.joiningDate || null,
  monthlySalary: Number(user.monthlySalary || 0),
  designation: user.designation || "",
  lastLoginAt: user.lastLoginAt || null,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const createTemporaryPassword = () => {
  const suffix = randomBytes(4).toString("hex");
  return `Ach@${suffix}9`;
};

export const normalizeEmail = (value) => String(value || "").trim().toLowerCase();

export const isEmail = (value) => /^\S+@\S+\.\S+$/.test(normalizeEmail(value));
