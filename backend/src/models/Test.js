import mongoose from "mongoose";

const testSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    batch: { type: mongoose.Schema.Types.ObjectId, ref: "Batch", required: true, index: true },
    subject: { type: String, required: true, trim: true },
    chapter: { type: String, trim: true, default: "" },
    examType: { type: String, enum: ["NEET", "JEE", "CET", "internal"], required: true },
    totalMarks: { type: Number, required: true, min: 1 },
    negativeMarking: { type: Number, min: 0, default: 0 },
    examDate: { type: Date, required: true, index: true },
    durationMinutes: { type: Number, required: true, min: 1 },
    instructions: { type: String, trim: true, default: "" },
    description: { type: String, trim: true, default: "" },
    questionPaper: { type: String, trim: true, default: "" },
    answerKey: { type: String, trim: true, default: "" },
    questions: [{ type: mongoose.Schema.Types.ObjectId, ref: "Question" }],
    shuffleQuestions: { type: Boolean, default: true },
    shuffleOptions: { type: Boolean, default: false },
    showResultImmediately: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ["draft", "published", "ready_for_exam_handler", "conducted", "result_published"],
      default: "draft",
      index: true,
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

testSchema.index({ batch: 1, subject: 1, examDate: -1 });

const Test = mongoose.model("Test", testSchema);

export default Test;
