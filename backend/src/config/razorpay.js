import { createHmac } from "node:crypto";

import Razorpay from "razorpay";

const keyId = process.env.RAZORPAY_KEY_ID || "";
const keySecret = process.env.RAZORPAY_KEY_SECRET || "";

const razorpay =
  keyId && keySecret
    ? new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
      })
    : null;

export const isRazorpayConfigured = Boolean(razorpay);
export const razorpayKeyId = keyId;

export const createRazorpayOrder = async ({ amount, receipt, notes }) => {
  if (!razorpay) {
    throw new Error("Razorpay is not configured.");
  }

  return razorpay.orders.create({
    amount: Math.round(Number(amount) * 100),
    currency: "INR",
    receipt,
    notes,
  });
};

export const verifyRazorpaySignature = ({
  orderId,
  paymentId,
  signature,
}) => {
  if (!keySecret) return false;
  const expected = createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  return expected === signature;
};
