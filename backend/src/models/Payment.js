import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    feeAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FeeAccount",
      required: true,
      index: true,
    },
    installmentId: { type: mongoose.Schema.Types.ObjectId, default: null },
    amount: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ["created", "paid", "failed", "cancelled"],
      default: "created",
      index: true,
    },
    method: {
      type: String,
      enum: ["razorpay", "cash", "upi", "card", "bank_transfer", "cheque"],
      required: true,
    },
    receiptNumber: { type: String, unique: true, sparse: true },
    razorpayOrderId: { type: String, trim: true, default: "" },
    razorpayPaymentId: { type: String, trim: true, default: "" },
    razorpaySignature: { type: String, select: false, default: "" },
    transactionReference: { type: String, trim: true, default: "" },
    paidAt: { type: Date, default: null },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    paymentDate: { type: Date, default: null },
    proof: {
      fileName: { type: String, trim: true, default: "" },
      fileType: { type: String, trim: true, default: "" },
      dataUrl: { type: String, default: "" },
    },
    cancelledAt: { type: Date, default: null },
    cancellationReason: { type: String, trim: true, default: "" },
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    notes: { type: String, trim: true, default: "" },
  },
  { timestamps: true },
);

paymentSchema.index({ student: 1, paidAt: -1 });
paymentSchema.index({ feeAccount: 1, status: 1 });

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;
