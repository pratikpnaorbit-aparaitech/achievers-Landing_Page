import FeeAccount from "../models/FeeAccount.js";
import SalaryRecord from "../models/SalaryRecord.js";
import User from "../models/User.js";
import {
  sendFeeDueAlertToAdminEmail,
  sendFeeReminderEmail,
  sendSalaryDueReminderEmail,
} from "./mailService.js";

const timeZone = process.env.FINANCE_TIME_ZONE || "Asia/Kolkata";
let reminderRunInProgress = false;

const dateKey = (value = new Date()) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(value);
  const lookup = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${lookup.year}-${lookup.month}-${lookup.day}`;
};

const daysBetween = (from, to) => {
  const [fromYear, fromMonth, fromDay] = dateKey(from).split("-").map(Number);
  const [toYear, toMonth, toDay] = dateKey(to).split("-").map(Number);
  return Math.round(
    (Date.UTC(toYear, toMonth - 1, toDay) - Date.UTC(fromYear, fromMonth - 1, fromDay)) /
      86_400_000,
  );
};

const sendToFinanceTeam = async (callback) => {
  const admins = await User.find({
    role: { $in: ["admin", "accountant"] },
    isActive: true,
  }).select("email").lean();
  const configuredEmail = String(process.env.ACCOUNTANT_EMAIL || "").trim().toLowerCase();
  const recipients = [...new Set([...admins.map((admin) => admin.email), configuredEmail].filter(Boolean))];
  await Promise.all(recipients.map((to) => callback(to)));
};

const runFeeReminders = async (today) => {
  const accounts = await FeeAccount.find({
    status: { $in: ["pending", "partial", "overdue"] },
  }).populate("student", "name email phone guardianName guardianPhone guardianEmail isActive");

  for (const account of accounts) {
    if (!account.student?.isActive) continue;
    let changed = false;
    for (const installment of account.installments) {
      if (installment.status === "paid") continue;
      const daysUntilDue = daysBetween(today, installment.dueDate);
      if (daysUntilDue < 0 || daysUntilDue > 5) continue;

      const reminderDate = dateKey(today);
      const amount = Math.max(0, Number(installment.amount) - Number(installment.paidAmount));
      const parentEmail = account.student.guardianEmail || account.student.email;

      if (parentEmail && !installment.parentReminderDates.includes(reminderDate)) {
        await sendFeeReminderEmail({
          to: parentEmail,
          name: account.student.guardianName || account.student.name,
          amount,
          dueDate: installment.dueDate,
          label: installment.label,
        });
        installment.parentReminderDates.push(reminderDate);
        changed = true;
      }

      if (!installment.adminReminderDates.includes(reminderDate)) {
        await sendToFinanceTeam((to) =>
          sendFeeDueAlertToAdminEmail({
            to,
            studentName: account.student.name,
            phone: account.student.guardianPhone || account.student.phone,
            amount,
            dueDate: installment.dueDate,
            label: installment.label,
          }),
        );
        installment.adminReminderDates.push(reminderDate);
        changed = true;
      }
    }
    if (changed) await account.save();
  }
};

const runSalaryReminders = async (today) => {
  const salaries = await SalaryRecord.find({
    status: "pending",
    dueDate: { $ne: null },
  }).populate("teacher", "name");

  for (const salary of salaries) {
    if (daysBetween(today, salary.dueDate) !== 2) continue;
    const reminderDate = dateKey(today);
    if (salary.reminderDates.includes(reminderDate)) continue;

    await sendToFinanceTeam((to) =>
      sendSalaryDueReminderEmail({
        to,
        teacherName: salary.teacher?.name || "Staff member",
        amount: salary.netAmount,
        dueDate: salary.dueDate,
        month: salary.month,
      }),
    );
    salary.reminderDates.push(reminderDate);
    await salary.save();
  }
};

export const runFinanceReminders = async () => {
  if (reminderRunInProgress) return;
  reminderRunInProgress = true;
  try {
    const today = new Date();
    await runFeeReminders(today);
    await runSalaryReminders(today);
  } catch (error) {
    console.warn(`Finance reminder job failed: ${error.message}`);
  } finally {
    reminderRunInProgress = false;
  }
};

export const startFinanceReminderService = () => {
  runFinanceReminders();
  return setInterval(runFinanceReminders, 60 * 60 * 1000);
};
