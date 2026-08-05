import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: { type: String, trim: true, default: "" },
    role: {
      type: String,
      enum: ["admin", "accountant", "teacher", "student"],
      required: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },
    isActive: { type: Boolean, default: true, index: true },
    mustChangePassword: { type: Boolean, default: false },
    admissionNumber: { type: String, trim: true, default: "" },
    employeeId: { type: String, trim: true, default: "" },
    course: { type: String, trim: true, default: "" },
    batch: { type: String, trim: true, default: "" },
    batchRef: { type: mongoose.Schema.Types.ObjectId, ref: "Batch", default: null, index: true },
    address: { type: String, trim: true, default: "" },
    schoolCollege: { type: String, trim: true, default: "" },
    standard: { type: String, trim: true, default: "" },
    stream: { type: String, enum: ["", "PCB", "PCM"], default: "" },
    targetExam: { type: String, enum: ["", "NEET", "JEE", "CET"], default: "" },
    rollNumber: { type: String, trim: true, default: "" },
    admissionDate: { type: Date, default: null },
    guardianName: { type: String, trim: true, default: "" },
    guardianPhone: { type: String, trim: true, default: "" },
    guardianEmail: { type: String, lowercase: true, trim: true, default: "" },
    subjects: [{ type: String, trim: true }],
    qualification: { type: String, trim: true, default: "" },
    experienceYears: { type: Number, min: 0, default: 0 },
    joiningDate: { type: Date, default: null },
    monthlySalary: { type: Number, min: 0, default: 0 },
    designation: { type: String, trim: true, default: "" },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true },
);

userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) {
    next();
    return;
  }

  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.password);
};

userSchema.index(
  { admissionNumber: 1 },
  {
    unique: true,
    partialFilterExpression: { admissionNumber: { $type: "string", $gt: "" } },
  },
);
userSchema.index(
  { employeeId: 1 },
  {
    unique: true,
    partialFilterExpression: { employeeId: { $type: "string", $gt: "" } },
  },
);
userSchema.index({ role: 1, isActive: 1, name: 1 });

const User = mongoose.model("User", userSchema);

export default User;
