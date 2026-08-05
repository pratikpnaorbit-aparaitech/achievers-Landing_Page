import mongoose from "mongoose";

const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true, default: "" },
    course: { type: String, trim: true, default: "" },
    message: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: ["new", "contacted", "closed"],
      default: "new",
      index: true,
    },
    adminNotes: { type: String, trim: true, default: "" },
  },
  { timestamps: true },
);

enquirySchema.index({ createdAt: -1, status: 1 });

const Enquiry = mongoose.model("Enquiry", enquirySchema);

export default Enquiry;
