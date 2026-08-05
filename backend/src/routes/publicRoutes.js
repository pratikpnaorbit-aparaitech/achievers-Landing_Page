import express from "express";

import Enquiry from "../models/Enquiry.js";
import User from "../models/User.js";
import { sendEnquiryAcknowledgementEmail } from "../services/mailService.js";
import asyncHandler from "../utils/asyncHandler.js";
import { isEmail, normalizeEmail } from "../utils/user.js";

const router = express.Router();

router.get(
  "/faculty",
  asyncHandler(async (_req, res) => {
    const faculty = await User.find({ role: "teacher", isActive: true })
      .select(
        "name subjects qualification experienceYears employeeId",
      )
      .sort({ experienceYears: -1, name: 1 })
      .limit(12)
      .lean();

    res.json({
      faculty: faculty.map((teacher) => ({
        id: teacher._id,
        name: teacher.name,
        subjects: teacher.subjects || [],
        qualification: teacher.qualification || "",
        experienceYears: Number(teacher.experienceYears || 0),
        employeeId: teacher.employeeId || "",
      })),
    });
  }),
);

router.post(
  "/enquiries",
  asyncHandler(async (req, res) => {
    const name = String(req.body?.name || "").trim();
    const phone = String(req.body?.phone || "").trim();
    const email = normalizeEmail(req.body?.email);
    const course = String(req.body?.course || "").trim();
    const message = String(req.body?.message || "").trim();

    if (name.length < 2 || phone.length < 7) {
      return res.status(400).json({ message: "Name and a valid mobile number are required." });
    }

    if (email && !isEmail(email)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    const enquiry = await Enquiry.create({
      name,
      phone,
      email,
      course,
      message,
    });

    if (email) {
      sendEnquiryAcknowledgementEmail({ to: email, name, course }).catch(
        (error) => console.warn(`Enquiry acknowledgement email failed: ${error.message}`),
      );
    }

    return res.status(201).json({
      message: "Your enquiry has been received. The academy team will contact you soon.",
      enquiryId: enquiry._id,
    });
  }),
);

export default router;
