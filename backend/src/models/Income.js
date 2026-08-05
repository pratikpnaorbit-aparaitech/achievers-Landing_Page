import mongoose from "mongoose";

const incomeSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: [
        "admission_charge",
        "exam_fee",
        "study_material",
        "workshop",
        "certification",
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
    receivedAt: { type: Date, required: true, index: true },
    receiptNumber: { type: String, trim: true, default: "" },
    notes: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: ["received", "cancelled"],
      default: "received",
      index: true,
    },
    cancelledAt: { type: Date, default: null },
    cancellationReason: { type: String, trim: true, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

incomeSchema.index({ receivedAt: -1, status: 1 });

const Income = mongoose.model("Income", incomeSchema);

export default Income;
