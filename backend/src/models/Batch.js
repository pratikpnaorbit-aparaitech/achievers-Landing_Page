import mongoose from "mongoose";

const teacherAssignmentSchema = new mongoose.Schema(
  {
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    subject: { type: String, required: true, trim: true },
  },
  { _id: true },
);

const batchSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true, maxlength: 120 },
    stream: { type: String, enum: ["PCB", "PCM"], required: true, index: true },
    targetExam: { type: String, enum: ["NEET", "JEE", "CET"], required: true, index: true },
    schedule: { type: String, trim: true, default: "" },
    capacity: { type: Number, min: 1, default: 60 },
    classroom: { type: String, trim: true, default: "" },
    teacherAssignments: [teacherAssignmentSchema],
    isActive: { type: Boolean, default: true, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

batchSchema.index({ stream: 1, targetExam: 1, isActive: 1 });
batchSchema.index({ "teacherAssignments.teacher": 1, isActive: 1 });

const Batch = mongoose.model("Batch", batchSchema);

export default Batch;
