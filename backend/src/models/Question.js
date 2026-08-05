import mongoose from "mongoose";

const optionSchema = new mongoose.Schema(
  {
    key: { type: String, enum: ["A", "B", "C", "D"], required: true },
    text: { type: String, required: true, trim: true, maxlength: 4000 },
  },
  { _id: false },
);

const questionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true, maxlength: 12000 },
    options: {
      type: [optionSchema],
      validate: {
        validator: (value) => Array.isArray(value) && value.length === 4,
        message: "Exactly four options are required.",
      },
    },
    correctAnswer: { type: String, enum: ["A", "B", "C", "D"], required: true },
    subject: { type: String, required: true, trim: true, index: true },
    chapter: { type: String, trim: true, default: "" },
    topic: { type: String, trim: true, default: "" },
    difficulty: { type: String, enum: ["easy", "medium", "hard"], default: "medium" },
    marks: { type: Number, min: 0.25, max: 100, default: 1 },
    explanation: { type: String, trim: true, default: "", maxlength: 12000 },
    source: {
      type: String,
      enum: ["manual", "smart_scan", "csv_import"],
      default: "manual",
    },
    scanConfidence: { type: Number, min: 0, max: 1, default: null },
    sourceName: { type: String, trim: true, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

questionSchema.index({ createdBy: 1, subject: 1, chapter: 1, isActive: 1 });

const Question = mongoose.model("Question", questionSchema);

export default Question;
