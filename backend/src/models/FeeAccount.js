import mongoose from "mongoose";

const installmentSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    dueDate: { type: Date, required: true },
    amount: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ["pending", "partial", "paid", "overdue"],
      default: "pending",
    },
    paidAt: { type: Date, default: null },
    parentReminderDates: [{ type: String, trim: true }],
    adminReminderDates: [{ type: String, trim: true }],
  },
  { timestamps: true },
);

const feeAccountSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    academicYear: { type: String, required: true, trim: true },
    course: { type: String, required: true, trim: true },
    baseFee: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    payableAmount: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    outstandingAmount: { type: Number, required: true, min: 0 },
    paymentPlan: {
      type: String,
      enum: ["one_time", "emi"],
      default: "one_time",
    },
    status: {
      type: String,
      enum: ["pending", "partial", "paid", "overdue"],
      default: "pending",
      index: true,
    },
    installments: [installmentSchema],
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

feeAccountSchema.index({ status: 1, academicYear: 1 });
feeAccountSchema.index({ "installments.dueDate": 1, "installments.status": 1 });

const FeeAccount = mongoose.model("FeeAccount", feeAccountSchema);

export default FeeAccount;
