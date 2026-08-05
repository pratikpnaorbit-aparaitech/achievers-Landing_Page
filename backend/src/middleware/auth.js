import jwt from "jsonwebtoken";

import { environment } from "../config/env.js";
import User from "../models/User.js";

export const requireAuth = async (req, res, next) => {
  try {
    const authorization = req.get("authorization") || "";
    const token = authorization.startsWith("Bearer ")
      ? authorization.slice(7).trim()
      : "";

    if (!token) {
      return res.status(401).json({ message: "Please log in to continue." });
    }

    const payload = jwt.verify(token, environment.jwtSecret);
    const user = await User.findById(payload.userId);

    if (!user) {
      return res.status(401).json({ message: "Account was not found." });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "This account is inactive. Please contact the academy administrator.",
        code: "ACCOUNT_INACTIVE",
      });
    }

    req.user = user;
    req.authToken = token;
    return next();
  } catch (error) {
    if (error?.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Your session has expired. Please log in again." });
    }

    return res.status(401).json({ message: "Invalid authentication session." });
  }
};

export const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
      return res.status(403).json({ message: "You do not have permission for this action." });
    }

    return next();
  };
