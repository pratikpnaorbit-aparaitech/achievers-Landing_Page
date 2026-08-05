const roundCurrency = (value) => Math.round((Number(value || 0) + Number.EPSILON) * 100) / 100;

const addMonths = (date, months) => {
  const result = new Date(date);
  const targetDay = result.getDate();
  result.setDate(1);
  result.setMonth(result.getMonth() + months);
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(targetDay, lastDay));
  return result;
};

export const createInstallmentSchedule = ({
  payableAmount,
  installmentCount,
  firstDueDate,
  paymentPlan,
  installments: customInstallments = [],
}) => {
  const count = paymentPlan === "emi" ? Math.max(1, Number(installmentCount || 1)) : 1;
  const total = roundCurrency(payableAmount);

  if (Array.isArray(customInstallments) && customInstallments.length) {
    if (customInstallments.length !== count) {
      throw new Error("Add an amount and due date for every installment.");
    }

    const schedule = customInstallments.map((item, index) => {
      const amount = roundCurrency(item?.amount);
      const dueDate = item?.dueDate ? new Date(item.dueDate) : null;
      if (amount <= 0 || !dueDate || Number.isNaN(dueDate.getTime())) {
        throw new Error(`Installment ${index + 1} needs a valid amount and due date.`);
      }
      return {
        label: String(item?.label || `Installment ${index + 1}`).trim(),
        dueDate,
        amount,
        paidAmount: 0,
        status: "pending",
        paidAt: null,
      };
    });

    const scheduledAmount = roundCurrency(
      schedule.reduce((sum, installment) => sum + installment.amount, 0),
    );
    if (scheduledAmount !== total) {
      throw new Error("Installment total must exactly match the payable fee.");
    }
    return schedule;
  }

  const standardAmount = roundCurrency(total / count);
  let assigned = 0;

  return Array.from({ length: count }, (_, index) => {
    const amount =
      index === count - 1 ? roundCurrency(total - assigned) : standardAmount;
    assigned = roundCurrency(assigned + amount);

    return {
      label: count === 1 ? "Full fee" : `Installment ${index + 1}`,
      dueDate: addMonths(new Date(firstDueDate), index),
      amount,
      paidAmount: 0,
      status: "pending",
      paidAt: null,
    };
  });
};

export const refreshFeeAccount = (feeAccount) => {
  const now = new Date();
  let paidAmount = 0;

  for (const installment of feeAccount.installments) {
    installment.paidAmount = roundCurrency(
      Math.min(Number(installment.paidAmount || 0), Number(installment.amount || 0)),
    );
    paidAmount = roundCurrency(paidAmount + installment.paidAmount);

    if (installment.paidAmount >= installment.amount) {
      installment.status = "paid";
      installment.paidAt ||= now;
    } else if (installment.paidAmount > 0) {
      installment.status = "partial";
      installment.paidAt = null;
    } else if (new Date(installment.dueDate) < now) {
      installment.status = "overdue";
      installment.paidAt = null;
    } else {
      installment.status = "pending";
      installment.paidAt = null;
    }
  }

  feeAccount.paidAmount = paidAmount;
  feeAccount.outstandingAmount = roundCurrency(
    Math.max(0, feeAccount.payableAmount - paidAmount),
  );

  if (feeAccount.outstandingAmount <= 0) {
    feeAccount.status = "paid";
  } else if (feeAccount.installments.some((item) => item.status === "overdue")) {
    feeAccount.status = "overdue";
  } else if (paidAmount > 0) {
    feeAccount.status = "partial";
  } else {
    feeAccount.status = "pending";
  }

  return feeAccount;
};

export const applyPayment = (feeAccount, amount, installmentId) => {
  let remaining = roundCurrency(amount);

  if (remaining <= 0) {
    throw new Error("Payment amount must be greater than zero.");
  }

  const candidates = installmentId
    ? feeAccount.installments.filter(
        (installment) => installment._id.toString() === String(installmentId),
      )
    : [...feeAccount.installments].sort(
        (a, b) => new Date(a.dueDate) - new Date(b.dueDate),
      );

  if (!candidates.length) {
    throw new Error("Installment was not found.");
  }

  const available = roundCurrency(
    candidates.reduce(
      (total, item) => total + Math.max(0, item.amount - item.paidAmount),
      0,
    ),
  );

  if (remaining > available) {
    throw new Error("Payment amount is greater than the outstanding installment amount.");
  }

  for (const installment of candidates) {
    if (remaining <= 0) break;
    const due = roundCurrency(installment.amount - installment.paidAmount);
    const applied = Math.min(due, remaining);
    installment.paidAmount = roundCurrency(installment.paidAmount + applied);
    remaining = roundCurrency(remaining - applied);
  }

  refreshFeeAccount(feeAccount);
  return feeAccount;
};

export const reversePayment = (feeAccount, amount, installmentId) => {
  let remaining = roundCurrency(amount);
  if (remaining <= 0) throw new Error("Payment amount must be greater than zero.");

  const candidates = installmentId
    ? feeAccount.installments.filter(
        (installment) => installment._id.toString() === String(installmentId),
      )
    : [...feeAccount.installments].sort(
        (a, b) => new Date(b.dueDate) - new Date(a.dueDate),
      );

  for (const installment of candidates) {
    if (remaining <= 0) break;
    const applied = Math.min(Number(installment.paidAmount || 0), remaining);
    installment.paidAmount = roundCurrency(Number(installment.paidAmount || 0) - applied);
    remaining = roundCurrency(remaining - applied);
  }

  if (remaining > 0) {
    throw new Error("Payment cannot be reversed because its allocation has changed.");
  }

  refreshFeeAccount(feeAccount);
  return feeAccount;
};

export const amountRemainingForInstallment = (feeAccount, installmentId) => {
  const installment = feeAccount.installments.id(installmentId);
  if (!installment) return 0;
  return roundCurrency(Math.max(0, installment.amount - installment.paidAmount));
};
