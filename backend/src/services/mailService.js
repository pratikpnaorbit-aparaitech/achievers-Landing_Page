import nodemailer from "nodemailer";

import { environment } from "../config/env.js";

const fromEmail =
  process.env.MAIL_FROM_EMAIL || process.env.BREVO_SMTP_USER || "";
const fromName = process.env.MAIL_FROM_NAME || environment.appName;
const brevoApiKey = process.env.BREVO_API_KEY || "";
const smtpPassword =
  process.env.BREVO_SMTP_KEY || process.env.BREVO_SMTP_PASSWORD || "";
const emailEnabled = process.env.EMAIL_ENABLED !== "false";

const smtpTransporter =
  process.env.BREVO_SMTP_USER && smtpPassword
    ? nodemailer.createTransport({
        host: process.env.BREVO_SMTP_HOST || "smtp-relay.brevo.com",
        port: Number(process.env.BREVO_SMTP_PORT || 587),
        secure: Number(process.env.BREVO_SMTP_PORT || 587) === 465,
        auth: {
          user: process.env.BREVO_SMTP_USER,
          pass: smtpPassword,
        },
      })
    : null;

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const emailShell = ({ title, preview, body }) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;background:#eef6fb;color:#16324a;font-family:Arial,sans-serif">
    <div style="display:none;max-height:0;overflow:hidden">${escapeHtml(preview)}</div>
    <div style="padding:28px 12px">
      <div style="max-width:620px;margin:auto">
        <div style="text-align:center;padding:18px">
          <div style="font-size:24px;font-weight:900;color:#0b5f9e">Achievers Academy</div>
          <div style="margin-top:5px;color:#6e8798;font-size:12px;letter-spacing:.12em;text-transform:uppercase">Learn today. Achieve tomorrow.</div>
        </div>
        <div style="background:white;border:1px solid #dcecf6;border-radius:22px;overflow:hidden;box-shadow:0 18px 50px rgba(13,75,126,.12)">
          <div style="padding:30px;background:linear-gradient(135deg,#075fa8,#16b6e6);color:white">
            <h1 style="margin:0;font-size:28px">${escapeHtml(title)}</h1>
            <p style="margin:10px 0 0;line-height:1.6;opacity:.92">${escapeHtml(preview)}</p>
          </div>
          <div style="padding:30px;line-height:1.7">${body}</div>
        </div>
        <p style="text-align:center;color:#7b91a2;font-size:12px;padding:16px">
          This is an automated message from Achievers Academy.
        </p>
      </div>
    </div>
  </body>
</html>`;

const sendViaBrevo = async ({ to, subject, html, text }) => {
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": brevoApiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: fromName, email: fromEmail },
      to: [{ email: to }],
      subject,
      htmlContent: html,
      textContent: text,
    }),
  });

  if (!response.ok) {
    const details = await response.json().catch(() => ({}));
    throw new Error(details.message || "Brevo rejected the email.");
  }
};

export const sendEmail = async ({ to, subject, html, text }) => {
  if (!emailEnabled) return { skipped: true };
  if (!to || !fromEmail) return { skipped: true };

  if (brevoApiKey) {
    await sendViaBrevo({ to, subject, html, text });
    return { sent: true, provider: "brevo-api" };
  }

  if (smtpTransporter) {
    await smtpTransporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      to,
      subject,
      html,
      text,
    });
    return { sent: true, provider: "smtp" };
  }

  return { skipped: true };
};

export const sendAccountCredentialsEmail = ({
  to,
  name,
  role,
  password,
}) =>
  sendEmail({
    to,
    subject: `Your Achievers Academy ${role} account`,
    text: `Hi ${name}, your ${role} account is ready. Email: ${to}. Temporary password: ${password}.`,
    html: emailShell({
      title: "Your academy account is ready",
      preview: `The administrator created your ${role} login.`,
      body: `
        <p>Hi <strong>${escapeHtml(name)}</strong>,</p>
        <p>Your ${escapeHtml(role)} dashboard account has been created by the academy administrator.</p>
        <div style="padding:18px;border-radius:14px;background:#eff8ff;border:1px solid #d7eaf7">
          <div><strong>Email:</strong> ${escapeHtml(to)}</div>
          <div style="margin-top:8px"><strong>Password:</strong> ${escapeHtml(password)}</div>
        </div>
        <p>Please keep these credentials private and change your password after signing in.</p>
      `,
    }),
  });

export const sendAccountStatusEmail = ({ to, name, isActive }) =>
  sendEmail({
    to,
    subject: `Achievers Academy account ${isActive ? "activated" : "deactivated"}`,
    text: `Hi ${name}, your Achievers Academy account has been ${isActive ? "activated" : "deactivated"}.`,
    html: emailShell({
      title: `Account ${isActive ? "activated" : "deactivated"}`,
      preview: isActive
        ? "You can now sign in to your academy dashboard."
        : "Dashboard access has been paused by the administrator.",
      body: `<p>Hi <strong>${escapeHtml(name)}</strong>, your account is now <strong>${isActive ? "active" : "inactive"}</strong>.</p>`,
    }),
  });

export const sendFeeReminderEmail = ({ to, name, amount, dueDate, label }) =>
  sendEmail({
    to,
    subject: "Achievers Academy fee reminder",
    text: `Hi ${name}, ${label} of ${currency(amount)} is due on ${new Date(dueDate).toLocaleDateString("en-IN")}.`,
    html: emailShell({
      title: "Fee installment reminder",
      preview: `${label} is due on ${new Date(dueDate).toLocaleDateString("en-IN")}.`,
      body: `<p>Hi <strong>${escapeHtml(name)}</strong>,</p><p>Your <strong>${escapeHtml(label)}</strong> payment of <strong>${escapeHtml(currency(amount))}</strong> is due on <strong>${escapeHtml(new Date(dueDate).toLocaleDateString("en-IN"))}</strong>.</p>`,
    }),
  });

export const sendFeeDueAlertToAdminEmail = ({ to, studentName, phone, amount, dueDate, label }) =>
  sendEmail({
    to,
    subject: `Fee follow-up: ${studentName} · ${label}`,
    text: `${studentName}'s ${label} of ${currency(amount)} is due on ${new Date(dueDate).toLocaleDateString("en-IN")}. Please call the parent${phone ? ` on ${phone}` : ""}.`,
    html: emailShell({
      title: "Fee follow-up needed",
      preview: `${studentName}'s ${label} is approaching its due date.`,
      body: `<p><strong>${escapeHtml(studentName)}</strong> has <strong>${escapeHtml(label)}</strong> of <strong>${escapeHtml(currency(amount))}</strong> due on <strong>${escapeHtml(new Date(dueDate).toLocaleDateString("en-IN"))}</strong>.</p><p>Please follow up with the parent${phone ? ` at <strong>${escapeHtml(phone)}</strong>` : ""}.</p>`,
    }),
  });

export const sendPaymentReceiptEmail = ({
  to,
  name,
  amount,
  receiptNumber,
  method,
}) =>
  sendEmail({
    to,
    subject: `Fee payment receipt ${receiptNumber}`,
    text: `Hi ${name}, we received ${currency(amount)}. Receipt: ${receiptNumber}.`,
    html: emailShell({
      title: "Fee payment received",
      preview: `Your payment of ${currency(amount)} was successful.`,
      body: `<p>Hi <strong>${escapeHtml(name)}</strong>,</p><div style="padding:18px;border-radius:14px;background:#edf9f2"><div><strong>Amount:</strong> ${escapeHtml(currency(amount))}</div><div><strong>Receipt:</strong> ${escapeHtml(receiptNumber)}</div><div><strong>Method:</strong> ${escapeHtml(method)}</div></div>`,
    }),
  });

export const sendSalaryUpdateEmail = ({
  to,
  name,
  month,
  amount,
  status,
}) =>
  sendEmail({
    to,
    subject: `Salary update for ${month}`,
    text: `Hi ${name}, your salary record for ${month} is ${status}. Net amount: ${currency(amount)}.`,
    html: emailShell({
      title: "Salary record updated",
      preview: `Your ${month} salary is marked ${status}.`,
      body: `<p>Hi <strong>${escapeHtml(name)}</strong>,</p><p>Net salary: <strong>${escapeHtml(currency(amount))}</strong><br />Status: <strong>${escapeHtml(status)}</strong></p>`,
    }),
  });

export const sendSalaryDueReminderEmail = ({ to, teacherName, amount, dueDate, month }) =>
  sendEmail({
    to,
    subject: `Upcoming salary: ${teacherName} · ${month}`,
    text: `${teacherName}'s salary of ${currency(amount)} is due on ${new Date(dueDate).toLocaleDateString("en-IN")}. Please arrange payment.`,
    html: emailShell({
      title: "Upcoming salary reminder",
      preview: `A salary payment is due in two days.`,
      body: `<p><strong>${escapeHtml(teacherName)}</strong>'s salary for <strong>${escapeHtml(month)}</strong> is due on <strong>${escapeHtml(new Date(dueDate).toLocaleDateString("en-IN"))}</strong>.</p><p>Net payable: <strong>${escapeHtml(currency(amount))}</strong></p>`,
    }),
  });

export const sendEnquiryAcknowledgementEmail = ({ to, name, course }) =>
  sendEmail({
    to,
    subject: "We received your Achievers Academy enquiry",
    text: `Hi ${name}, we received your enquiry${course ? ` for ${course}` : ""}.`,
    html: emailShell({
      title: "Enquiry received",
      preview: "Our admissions team will contact you soon.",
      body: `<p>Hi <strong>${escapeHtml(name)}</strong>, thank you for contacting Achievers Academy${course ? ` about <strong>${escapeHtml(course)}</strong>` : ""}. Our team will get back to you shortly.</p>`,
    }),
  });
