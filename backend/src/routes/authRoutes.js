import express from "express";
import jwt from "jsonwebtoken";

import { environment } from "../config/env.js";
import { requireAuth } from "../middleware/auth.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import { isEmail, normalizeEmail, sanitizeUser } from "../utils/user.js";

const router = express.Router();

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const password = String(req.body?.password || "");

    if (!isEmail(email) || !password) {
      return res.status(400).json({ message: "Valid email and password are required." });
    }

    const user = await User.findOne({ email }).select("+password");
    const passwordMatches = user
      ? await user.comparePassword(password)
      : false;

    if (!user || !passwordMatches) {
      return res.status(401).json({ message: "Incorrect email or password." });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "This account is inactive. Please contact the academy administrator.",
        code: "ACCOUNT_INACTIVE",
      });
    }

    const token = jwt.sign(
      { userId: user._id.toString(), role: user.role },
      environment.jwtSecret,
      { expiresIn: "12h" },
    );

    user.lastLoginAt = new Date();
    await user.save();

    return res.json({ token, user: sanitizeUser(user) });
  }),
);

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ user: sanitizeUser(req.user) });
  }),
);

router.patch(
  "/change-password",
  requireAuth,
  asyncHandler(async (req, res) => {
    const currentPassword = String(req.body?.currentPassword || "");
    const newPassword = String(req.body?.newPassword || "");

    if (!currentPassword || newPassword.length < 8) {
      return res.status(400).json({
        message: "Current password and a new password of at least 8 characters are required.",
      });
    }

    const user = await User.findById(req.user._id).select("+password");
    if (!(await user.comparePassword(currentPassword))) {
      return res.status(400).json({ message: "Current password is incorrect." });
    }

    user.password = newPassword;
    user.mustChangePassword = false;
    await user.save();
    return res.json({ message: "Password updated successfully." });
  }),
);

export default router;
