import User from "../models/User.js";
import { normalizeEmail } from "../utils/user.js";

const bootstrapAdmin = async () => {
  const email = normalizeEmail(process.env.ADMIN_EMAIL);
  const password = String(process.env.ADMIN_PASSWORD || "");

  if (!email || password.length < 6) {
    console.warn("Admin seed skipped: ADMIN_EMAIL and ADMIN_PASSWORD are required.");
    return null;
  }

  const existing = await User.findOne({ email }).select("+password");
  if (existing) {
    let changed = false;
    if (existing.role !== "admin") {
      existing.role = "admin";
      changed = true;
    }
    if (!existing.isActive) {
      existing.isActive = true;
      changed = true;
    }
    if (changed) await existing.save();
    return existing;
  }

  return User.create({
    name: process.env.ADMIN_NAME || "Academy Administrator",
    email,
    password,
    role: "admin",
    isActive: true,
  });
};

export default bootstrapAdmin;
