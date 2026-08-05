import mongoose from "mongoose";

const salaryRecordSchema = new mongoose.Schema(
  {
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    month: {
      type: String,
      required: true,
      match: /^\d{4}-(0[1-9]|1[0-2])$/,
    },
    grossAmount: { type: Number, required: true, min: 0 },
    deductions: { type: Number, default: 0, min: 0 },
    attendanceDeduction: { type: Number, default: 0, min: 0 },
    bonus: { type: Number, default: 0, min: 0 },
    advanceSalary: { type: Number, default: 0, min: 0 },
    netAmount: { type: Number, required: true, min: 0 },
    dueDate: { type: Date, default: null, index: true },
    status: {
      type: String,
      enum: ["pending", "paid", "cancelled"],
      default: "pending",
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: ["bank_transfer", "cash", "upi", "cheque"],
      default: "bank_transfer",
    },
    transactionReference: { type: String, trim: true, default: "" },
    paidAt: { type: Date, default: null },
    reminderDates: [{ type: String, trim: true }],
    cancelledAt: { type: Date, default: null },
    cancellationReason: { type: String, trim: true, default: "" },
    notes: { type: String, trim: true, default: "" },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

salaryRecordSchema.index({ teacher: 1, month: 1 }, { unique: true });
salaryRecordSchema.index({ month: -1, status: 1 });

const SalaryRecord = mongoose.model("SalaryRecord", salaryRecordSchema);

export default SalaryRecord;
