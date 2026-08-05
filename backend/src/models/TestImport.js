import mongoose from "mongoose";

const scannedOptionSchema = new mongoose.Schema(
  {
    key: { type: String, enum: ["A", "B", "C", "D"], required: true },
    text: { type: String, trim: true, default: "" },
  },
  { _id: false },
);

const scannedQuestionSchema = new mongoose.Schema(
  {
    question: { type: String, trim: true, default: "" },
    options: { type: [scannedOptionSchema], default: [] },
    correctAnswer: { type: String, enum: ["A", "B", "C", "D", "UNKNOWN"], default: "UNKNOWN" },
    subject: { type: String, trim: true, default: "" },
    chapter: { type: String, trim: true, default: "" },
    topic: { type: String, trim: true, default: "" },
    difficulty: { type: String, enum: ["easy", "medium", "hard"], default: "medium" },
    marks: { type: Number, min: 0.25, max: 100, default: 1 },
    explanation: { type: String, trim: true, default: "" },
    confidence: { type: Number, min: 0, max: 1, default: 0 },
    selected: { type: Boolean, default: true },
  },
  { _id: true },
);

const testImportSchema = new mongoose.Schema(
  {
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    sourceName: { type: String, trim: true, default: "" },
    sourceType: { type: String, enum: ["image", "text"], required: true },
    subject: { type: String, trim: true, default: "" },
    chapter: { type: String, trim: true, default: "" },
    extractionMethod: { type: String, enum: ["ai_vision", "text_parser"], required: true },
    status: { type: String, enum: ["review", "committed", "failed"], default: "review", index: true },
    questions: { type: [scannedQuestionSchema], default: [] },
    warnings: { type: [String], default: [] },
    error: { type: String, trim: true, default: "" },
    committedQuestionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Question" }],
  },
  { timestamps: true },
);

testImportSchema.index({ createdBy: 1, status: 1, createdAt: -1 });

const TestImport = mongoose.model("TestImport", testImportSchema);

export default TestImport;
