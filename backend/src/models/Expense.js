import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: [
        "rent",
        "electricity",
        "internet",
        "staff_salary",
        "marketing",
        "stationery",
        "maintenance",
        "software",
        "other",
      ],
      required: true,
      index: true,
    },
    description: { type: String, required: true, trim: true, maxlength: 240 },
    amount: { type: Number, required: true, min: 1 },
    paymentMethod: {
      type: String,
      enum: ["cash", "upi", "card", "bank_transfer", "cheque"],
      default: "cash",
    },
    referenceNumber: { type: String, trim: true, default: "" },
    expenseDate: { type: Date, required: true, index: true },
    receipt: {
      fileName: { type: String, trim: true, default: "" },
      fileType: { type: String, trim: true, default: "" },
      dataUrl: { type: String, default: "" },
    },
    notes: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: ["recorded", "cancelled"],
      default: "recorded",
      index: true,
    },
    cancelledAt: { type: Date, default: null },
    cancellationReason: { type: String, trim: true, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

expenseSchema.index({ expenseDate: -1, status: 1 });

const Expense = mongoose.model("Expense", expenseSchema);

export default Expense;
