import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FaChalkboardTeacher,
  FaChartLine,
  FaClock,
  FaFileExport,
  FaFileInvoiceDollar,
  FaMoneyBillWave,
  FaPlus,
  FaRupeeSign,
  FaSync,
  FaTachometerAlt,
  FaUserGraduate,
  FaWallet,
} from "react-icons/fa";

import { api, messageFromError } from "../../config/api";
import DashboardLayout from "./DashboardLayout";

const navigation = [
  { id: "overview", label: "Accounts dashboard", icon: <FaTachometerAlt /> },
  { id: "fees", label: "Fees & installments", icon: <FaMoneyBillWave /> },
  { id: "payments", label: "Payment register", icon: <FaFileInvoiceDollar /> },
  { id: "income", label: "Other income", icon: <FaChartLine /> },
  { id: "expenses", label: "Expenses", icon: <FaWallet /> },
  { id: "salaries", label: "Salary & staff", icon: <FaWallet /> },
  { id: "reports", label: "Reports & export", icon: <FaFileExport /> },
];

const emptyUserForm = {
  role: "student",
  name: "",
  email: "",
  phone: "",
  password: "",
  admissionNumber: "",
  employeeId: "",
  course: "",
  batch: "",
  guardianName: "",
  guardianPhone: "",
  guardianEmail: "",
  subjects: "",
  qualification: "",
  experienceYears: "",
  joiningDate: "",
  monthlySalary: "",
  designation: "",
  isActive: true,
};

const emptyFeeForm = {
  studentId: "",
  academicYear: "2026-27",
  course: "",
  baseFee: "",
  discount: "0",
  paymentPlan: "emi",
  installmentCount: "4",
  firstDueDate: new Date().toISOString().slice(0, 10),
  installments: [],
  notes: "",
};

const emptySalaryForm = {
  teacherId: "",
  month: new Date().toISOString().slice(0, 7),
  grossAmount: "",
  deductions: "0",
  attendanceDeduction: "0",
  bonus: "0",
  advanceSalary: "0",
  dueDate: "",
  status: "pending",
  paymentMethod: "bank_transfer",
  transactionReference: "",
  notes: "",
};

const emptyPaymentForm = {
  feeAccountId: "",
  installmentId: "",
  amount: "",
  method: "cash",
  paymentDate: new Date().toISOString().slice(0, 10),
  transactionReference: "",
  notes: "",
  proof: { fileName: "", fileType: "", dataUrl: "" },
};

const emptyExpenseForm = {
  category: "rent",
  description: "",
  amount: "",
  paymentMethod: "cash",
  expenseDate: new Date().toISOString().slice(0, 10),
  referenceNumber: "",
  notes: "",
  receipt: { fileName: "", fileType: "", dataUrl: "" },
};

const emptyIncomeForm = {
  category: "admission_charge",
  description: "",
  amount: "",
  paymentMethod: "cash",
  receivedAt: new Date().toISOString().slice(0, 10),
  receiptNumber: "",
  referenceNumber: "",
  notes: "",
};

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const date = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

const isoDate = (value) => (value ? new Date(value).toISOString().slice(0, 10) : "");

const nextMonthDate = (dateValue, months) => {
  const result = new Date(`${dateValue}T12:00:00`);
  result.setMonth(result.getMonth() + months);
  return result.toISOString().slice(0, 10);
};

const feeInstallments = (form, count = Number(form.installmentCount || 1)) => {
  const payable = Math.max(0, Number(form.baseFee || 0) - Number(form.discount || 0));
  const amount = Math.floor((payable / Math.max(count, 1)) * 100) / 100;
  let allocated = 0;
  return Array.from({ length: Math.max(count, 1) }, (_, index) => {
    const currentAmount = index === count - 1 ? payable - allocated : amount;
    allocated += currentAmount;
    return {
      label: `Installment ${index + 1}`,
      amount: String(currentAmount),
      dueDate: nextMonthDate(form.firstDueDate, index),
    };
  });
};

const downloadCsv = (filename, rows) => {
  const escape = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const content = rows.map((row) => row.map(escape).join(",")).join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
};

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [overview, setOverview] = useState(null);
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [fees, setFees] = useState([]);
  const [payments, setPayments] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [income, setIncome] = useState([]);
  const [salaries, setSalaries] = useState([]);
  const [enquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState("");
  const [editingUserId, setEditingUserId] = useState("");
  const [userForm, setUserForm] = useState(emptyUserForm);
  const [feeForm, setFeeForm] = useState(emptyFeeForm);
  const [paymentForm, setPaymentForm] = useState(emptyPaymentForm);
  const [expenseForm, setExpenseForm] = useState(emptyExpenseForm);
  const [incomeForm, setIncomeForm] = useState(emptyIncomeForm);
  const [salaryForm, setSalaryForm] = useState(emptySalaryForm);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [
        dashboardResult,
        studentResult,
        teacherResult,
        feeResult,
        paymentResult,
        expenseResult,
        incomeResult,
        salaryResult,
      ] =
        await Promise.all([
          api.get("/admin/dashboard"),
          api.get("/admin/users?role=student"),
          api.get("/admin/users?role=teacher"),
          api.get("/admin/fees"),
          api.get("/admin/payments"),
          api.get("/admin/expenses"),
          api.get("/admin/income"),
          api.get("/admin/salaries"),
        ]);
      setOverview(dashboardResult.data);
      setStudents(studentResult.data.users || []);
      setTeachers(teacherResult.data.users || []);
      setFees(feeResult.data.accounts || []);
      setPayments(paymentResult.data.payments || []);
      setExpenses(expenseResult.data.expenses || []);
      setIncome(incomeResult.data.income || []);
      setSalaries(salaryResult.data.records || []);
    } catch (requestError) {
      setError(messageFromError(requestError, "Dashboard data could not be loaded."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const showNotice = (message) => {
    setError("");
    setNotice(message);
    window.setTimeout(() => setNotice(""), 7000);
  };

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return students;
    return students.filter((student) =>
      [student.name, student.email, student.admissionNumber, student.course, student.batch]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [students, search]);

  const filteredTeachers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return teachers;
    return teachers.filter((teacher) =>
      [
        teacher.name,
        teacher.email,
        teacher.employeeId,
        ...(teacher.subjects || []),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [teachers, search]);

  const openAccountForm = (role, user = null) => {
    setEditingUserId(user?.id || "");
    setUserForm({
      ...emptyUserForm,
      ...user,
      role,
      subjects: (user?.subjects || []).join(", "),
      joiningDate: user?.joiningDate
        ? new Date(user.joiningDate).toISOString().slice(0, 10)
        : "",
      password: "",
    });
    setModal("account");
  };

  const saveAccount = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...userForm,
        experienceYears: Number(userForm.experienceYears || 0),
        monthlySalary: Number(userForm.monthlySalary || 0),
      };
      const { data } = editingUserId
        ? await api.patch(`/admin/users/${editingUserId}`, payload)
        : await api.post("/admin/users", payload);

      const passwordMessage = data.temporaryPassword
        ? ` Login password: ${data.temporaryPassword}`
        : "";
      showNotice(`${data.message}${passwordMessage}`);
      setModal("");
      await loadData();
    } catch (requestError) {
      setError(messageFromError(requestError, "Account could not be saved."));
    } finally {
      setSaving(false);
    }
  };

  const toggleAccount = async (user) => {
    try {
      const { data } = await api.patch(`/admin/users/${user.id}/status`, {
        isActive: !user.isActive,
      });
      showNotice(data.message);
      await loadData();
    } catch (requestError) {
      setError(messageFromError(requestError));
    }
  };

  const resetPassword = async (user) => {
    const password = window.prompt(
      `Set a new password for ${user.name} (minimum 8 characters):`,
    );
    if (password === null) return;
    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      const { data } = await api.patch(`/admin/users/${user.id}/password`, {
        password,
      });
      showNotice(`${data.message} New password: ${data.temporaryPassword}`);
    } catch (requestError) {
      setError(messageFromError(requestError));
    }
  };

  const deleteAccount = async (user) => {
    if (
      !window.confirm(
        `Delete ${user.name}'s ${user.role} account and all related records?`,
      )
    ) {
      return;
    }
    try {
      const { data } = await api.delete(`/admin/users/${user.id}`);
      showNotice(data.message);
      await loadData();
    } catch (requestError) {
      setError(messageFromError(requestError));
    }
  };

  const saveFeePlan = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const student = students.find((item) => item.id === feeForm.studentId);
      const { data } = await api.post("/admin/fees", {
        ...feeForm,
        course: feeForm.course || student?.course,
        baseFee: Number(feeForm.baseFee),
        discount: Number(feeForm.discount || 0),
        installmentCount: Number(feeForm.installmentCount || 1),
        installments:
          feeForm.paymentPlan === "emi"
            ? feeForm.installments.map((installment) => ({
                ...installment,
                amount: Number(installment.amount),
              }))
            : undefined,
      });
      showNotice(data.message);
      setModal("");
      setFeeForm(emptyFeeForm);
      await loadData();
    } catch (requestError) {
      setError(messageFromError(requestError, "Fee plan could not be saved."));
    } finally {
      setSaving(false);
    }
  };

  const recordPayment = (account, installment = null) => {
    const target =
      installment || account.installments?.find((item) => item.status !== "paid");
    setPaymentForm({
      ...emptyPaymentForm,
      feeAccountId: account._id,
      installmentId: target?._id || "",
      amount: String(Math.max(0, Number(target?.amount || 0) - Number(target?.paidAmount || 0))),
    });
    setModal("payment");
  };

  const savePayment = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post(
        `/admin/fees/${paymentForm.feeAccountId}/payments`,
        {
          ...paymentForm,
          amount: Number(paymentForm.amount),
        },
      );
      showNotice(data.message);
      setModal("");
      setPaymentForm(emptyPaymentForm);
      await loadData();
    } catch (requestError) {
      setError(messageFromError(requestError));
    } finally {
      setSaving(false);
    }
  };

  const cancelPayment = async (payment) => {
    if (!window.confirm(`Cancel receipt ${payment.receiptNumber || "payment"}? The student balance will be restored.`)) return;
    try {
      const { data } = await api.patch(`/admin/payments/${payment._id}/cancel`, {
        reason: "Cancelled from accounts dashboard",
      });
      showNotice(data.message);
      await loadData();
    } catch (requestError) {
      setError(messageFromError(requestError));
    }
  };

  const sendReminder = async (account) => {
    try {
      const { data } = await api.post(`/admin/fees/${account._id}/remind`);
      showNotice(data.message);
    } catch (requestError) {
      setError(messageFromError(requestError));
    }
  };

  const openSalaryForm = () => {
    setSalaryForm(emptySalaryForm);
    setModal("salary");
  };

  const saveSalary = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post("/admin/salaries", {
        ...salaryForm,
        grossAmount: Number(salaryForm.grossAmount),
        deductions: Number(salaryForm.deductions || 0),
        attendanceDeduction: Number(salaryForm.attendanceDeduction || 0),
        bonus: Number(salaryForm.bonus || 0),
        advanceSalary: Number(salaryForm.advanceSalary || 0),
      });
      showNotice(data.message);
      setModal("");
      await loadData();
    } catch (requestError) {
      setError(messageFromError(requestError, "Salary record could not be saved."));
    } finally {
      setSaving(false);
    }
  };

  const toggleSalary = async (record) => {
    try {
      const { data } = await api.patch(`/admin/salaries/${record._id}`, {
        status: record.status === "paid" ? "pending" : "paid",
      });
      showNotice(data.message);
      await loadData();
    } catch (requestError) {
      setError(messageFromError(requestError));
    }
  };

  const deleteSalary = async (record) => {
    if (!window.confirm(`Cancel ${record.month} salary record? The record will remain in the audit trail.`)) return;
    try {
      const { data } = await api.delete(`/admin/salaries/${record._id}`);
      showNotice(data.message);
      await loadData();
    } catch (requestError) {
      setError(messageFromError(requestError));
    }
  };

  const saveExpense = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post("/admin/expenses", {
        ...expenseForm,
        amount: Number(expenseForm.amount),
      });
      showNotice(data.message);
      setModal("");
      setExpenseForm(emptyExpenseForm);
      await loadData();
    } catch (requestError) {
      setError(messageFromError(requestError, "Expense could not be saved."));
    } finally {
      setSaving(false);
    }
  };

  const saveIncome = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post("/admin/income", {
        ...incomeForm,
        amount: Number(incomeForm.amount),
      });
      showNotice(data.message);
      setModal("");
      setIncomeForm(emptyIncomeForm);
      await loadData();
    } catch (requestError) {
      setError(messageFromError(requestError, "Income could not be saved."));
    } finally {
      setSaving(false);
    }
  };

  const cancelEntry = async (type, entry) => {
    if (!window.confirm(`Cancel this ${type} entry? It will remain in the audit history.`)) return;
    try {
      const { data } = await api.patch(`/admin/${type}/${entry._id}/cancel`, {
        reason: "Cancelled from accounts dashboard",
      });
      showNotice(data.message);
      await loadData();
    } catch (requestError) {
      setError(messageFromError(requestError));
    }
  };

  const updateEnquiry = async (enquiry, status) => {
    try {
      const { data } = await api.patch(`/admin/enquiries/${enquiry._id}`, {
        status,
      });
      showNotice(data.message);
      await loadData();
    } catch (requestError) {
      setError(messageFromError(requestError));
    }
  };

  const metricCards = [
    {
      label: "Today's fee collection",
      value: currency(overview?.metrics?.accounts?.todayFeeCollection),
      detail: "Verified payments today",
      icon: <FaRupeeSign />,
    },
    {
      label: "This month's collection",
      value: currency(overview?.metrics?.accounts?.monthlyIncome),
      detail: `${currency(overview?.metrics?.accounts?.monthlyOtherIncome)} other income`,
      icon: <FaChartLine />,
    },
    {
      label: "Pending fees",
      value: currency(overview?.metrics?.fees?.outstanding),
      detail: `${overview?.metrics?.accounts?.overdueInstallments || 0} overdue installments`,
      icon: <FaRupeeSign />,
    },
    {
      label: "Total expenses",
      value: currency(overview?.metrics?.accounts?.monthlyExpenses),
      detail: `${currency(overview?.metrics?.accounts?.paidSalaries)} paid salaries`,
      icon: <FaWallet />,
    },
    {
      label: "Net balance",
      value: currency(overview?.metrics?.accounts?.netBalance),
      detail: "Income − expenses this month",
      icon: <FaMoneyBillWave />,
    },
    {
      label: "Total students",
      value: overview?.metrics?.studentCount || 0,
      detail: `${overview?.metrics?.activeStudentCount || 0} active`,
      icon: <FaUserGraduate />,
    },
    {
      label: "Overdue installments",
      value: overview?.metrics?.accounts?.overdueInstallments || 0,
      detail: "Need parent follow-up",
      icon: <FaClock />,
    },
    {
      label: "Pending salaries",
      value: currency(overview?.metrics?.salaries?.pending?.amount),
      detail: `${overview?.metrics?.salaries?.pending?.count || 0} records`,
      icon: <FaChalkboardTeacher />,
    },
  ];

  return (
    <DashboardLayout
      title="Accounts dashboard"
      subtitle="Manage fees, collections, expenses, salaries and finance reports in one place."
      navigation={navigation}
      activeTab={activeTab}
      onTabChange={(tab) => {
        setActiveTab(tab);
        setSearch("");
        setError("");
      }}
    >
      {notice && <div className="dashboard-notice">{notice}</div>}
      {error && <div className="dashboard-notice error">{error}</div>}

      {activeTab === "overview" && (
        <>
          <div className="dashboard-section-heading">
            <div>
              <h2>Academy at a glance</h2>
              <p>Collections, costs, fee follow-ups and staff payments in one place.</p>
            </div>
            <button
              type="button"
              className="dashboard-secondary-button"
              onClick={loadData}
              disabled={loading}
            >
              <FaSync />
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          <div className="dashboard-metrics">
            {metricCards.map((metric) => (
              <article className="dashboard-metric-card" key={metric.label}>
                <div>
                  <span>{metric.label}</span>
                  {metric.icon}
                </div>
                <strong>{metric.value}</strong>
                <span>{metric.detail}</span>
              </article>
            ))}
          </div>

          <div className="dashboard-grid-two">
            <section className="dashboard-panel">
              <div className="dashboard-panel-heading">
                <h3>Recent transactions</h3>
                <span>Income and expenses</span>
              </div>
              <div className="dashboard-list">
                {(overview?.recentTransactions || []).length ? (
                  overview.recentTransactions.map((transaction) => (
                    <div className="dashboard-list-item" key={transaction._id}>
                      <span>
                        <strong>{transaction.title}</strong>
                        {transaction.type} · {transaction.method || "—"} · {date(transaction.date)}
                      </span>
                      <strong className={transaction.direction === "out" ? "dashboard-amount-out" : ""}>
                        {transaction.direction === "out" ? "−" : "+"}{currency(transaction.amount)}
                      </strong>
                    </div>
                  ))
                ) : (
                  <div className="dashboard-empty">No payments recorded yet.</div>
                )}
              </div>
            </section>

            <section className="dashboard-panel">
              <div className="dashboard-panel-heading">
                <h3>Attention needed</h3>
                <span>Current queue</span>
              </div>
              <div className="dashboard-list">
                {(overview?.dueSoon || []).length ? (
                  overview.dueSoon.slice(0, 5).map((installment) => (
                    <div className="dashboard-list-item" key={`${installment.feeAccountId}-${installment._id}`}>
                      <span>
                        <strong>{installment.student?.name || "Student"}</strong>
                        {installment.label} · due {date(installment.dueDate)}
                      </span>
                      <strong>{currency(installment.amount)}</strong>
                    </div>
                  ))
                ) : (
                  <div className="dashboard-empty">No installments due in the next 5 days.</div>
                )}
              </div>
            </section>
          </div>
        </>
      )}

      {["students", "teachers"].includes(activeTab) && (
        <AccountSection
          role={activeTab === "students" ? "student" : "teacher"}
          users={activeTab === "students" ? filteredStudents : filteredTeachers}
          search={search}
          setSearch={setSearch}
          onAdd={() =>
            openAccountForm(activeTab === "students" ? "student" : "teacher")
          }
          onEdit={(user) => openAccountForm(user.role, user)}
          onToggle={toggleAccount}
          onResetPassword={resetPassword}
          onDelete={deleteAccount}
        />
      )}

      {activeTab === "fees" && (
        <section>
          <div className="dashboard-section-heading">
            <div>
              <h2>Student fees, EMI &amp; installments</h2>
              <p>Create fee plans, collect offline payments and send reminders.</p>
            </div>
            <button
              type="button"
              className="dashboard-primary-button"
              onClick={() => {
                setFeeForm(emptyFeeForm);
                setModal("fee");
              }}
            >
              <FaPlus />
              Assign fee plan
            </button>
          </div>
          <div className="dashboard-table-wrap">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Plan</th>
                  <th>Payable</th>
                  <th>Paid</th>
                  <th>Outstanding</th>
                  <th>Installment schedule</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {fees.map((account) => (
                  <tr key={account._id}>
                    <td>
                      <strong>{account.student?.name || "Deleted student"}</strong>
                      <small>{account.student?.admissionNumber}</small>
                    </td>
                    <td>
                      <strong>{account.course}</strong>
                      <small>
                        {account.paymentPlan === "emi"
                          ? `${account.installments?.length || 0} installments`
                          : "One-time payment"}
                      </small>
                    </td>
                    <td>{currency(account.payableAmount)}</td>
                    <td>{currency(account.paidAmount)}</td>
                    <td>{currency(account.outstandingAmount)}</td>
                    <td>
                      <div className="dashboard-installment-summary">
                        {(account.installments || []).map((installment) => (
                          <button
                            type="button"
                            key={installment._id}
                            className={`dashboard-installment-chip ${installment.status}`}
                            onClick={() => recordPayment(account, installment)}
                            disabled={installment.status === "paid"}
                            title={installment.status === "paid" ? "Paid" : "Record payment for this installment"}
                          >
                            {installment.label}: {currency(installment.amount)} · {date(installment.dueDate)}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td>
                      <span className={`dashboard-status ${account.status}`}>
                        {account.status}
                      </span>
                    </td>
                    <td>
                      <div className="dashboard-table-actions">
                        <button
                          type="button"
                          className="dashboard-small-button success"
                          onClick={() => recordPayment(account)}
                          disabled={account.status === "paid"}
                        >
                          Record payment
                        </button>
                        <button
                          type="button"
                          className="dashboard-small-button"
                          onClick={() => sendReminder(account)}
                          disabled={account.status === "paid"}
                        >
                          Send reminder
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!fees.length && (
              <div className="dashboard-empty">No fee plans created yet.</div>
            )}
          </div>
        </section>
      )}

      {activeTab === "payments" && (
        <section>
          <div className="dashboard-section-heading">
            <div>
              <h2>Payment register</h2>
              <p>Every fee receipt, payment mode, reference and collection detail.</p>
            </div>
            <button type="button" className="dashboard-secondary-button" onClick={() => setActiveTab("fees")}>
              Select fee plan to record payment
            </button>
          </div>
          <div className="dashboard-table-wrap">
            <table className="dashboard-table">
              <thead><tr><th>Receipt</th><th>Student</th><th>Amount</th><th>Mode & reference</th><th>Payment date</th><th>Collected by</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment._id}>
                    <td><strong>{payment.receiptNumber || "Draft receipt"}</strong><small>{payment.proof?.fileName || "No proof attached"}</small></td>
                    <td><strong>{payment.student?.name || "Deleted student"}</strong><small>{payment.student?.admissionNumber}</small></td>
                    <td><strong>{currency(payment.amount)}</strong></td>
                    <td>{payment.method?.replaceAll("_", " ")}<small>{payment.transactionReference || "No reference"}</small></td>
                    <td>{date(payment.paymentDate || payment.paidAt)}</td>
                    <td>{payment.recordedBy?.name || "Online / system"}</td>
                    <td><span className={`dashboard-status ${payment.status}`}>{payment.status}</span></td>
                    <td><div className="dashboard-table-actions">
                      <button type="button" className="dashboard-small-button" onClick={() => window.print()}>Print / PDF</button>
                      <button type="button" className="dashboard-small-button danger" disabled={payment.status !== "paid"} onClick={() => cancelPayment(payment)}>Cancel</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!payments.length && <div className="dashboard-empty">No payments have been recorded yet.</div>}
          </div>
        </section>
      )}

      {activeTab === "income" && (
        <FinanceEntriesSection
          title="Other income"
          subtitle="Record admission charges, exam fees, materials, workshops and other academy income."
          buttonLabel="Add income"
          entries={income}
          kind="income"
          onAdd={() => { setIncomeForm(emptyIncomeForm); setModal("income"); }}
          onCancel={cancelEntry}
        />
      )}

      {activeTab === "expenses" && (
        <FinanceEntriesSection
          title="Expense management"
          subtitle="Track rent, utilities, marketing, stationery, maintenance and operating costs."
          buttonLabel="Add expense"
          entries={expenses}
          kind="expenses"
          onAdd={() => { setExpenseForm(emptyExpenseForm); setModal("expense"); }}
          onCancel={cancelEntry}
        />
      )}

      {activeTab === "salaries" && (
        <section>
          <div className="dashboard-section-heading">
            <div>
              <h2>Teacher salary management</h2>
              <p>Create monthly salary records and track pending or paid status.</p>
            </div>
            <button
              type="button"
              className="dashboard-primary-button"
              onClick={openSalaryForm}
            >
              <FaPlus />
              Add salary record
            </button>
          </div>
          <div className="dashboard-table-wrap">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Teacher</th>
                  <th>Month</th>
                  <th>Gross</th>
                  <th>Deductions</th>
                  <th>Net salary</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {salaries.map((record) => (
                  <tr key={record._id}>
                    <td>
                      <strong>{record.teacher?.name || "Deleted teacher"}</strong>
                      <small>{record.teacher?.employeeId}</small>
                    </td>
                    <td>{record.month}</td>
                    <td>{currency(record.grossAmount)}</td>
                    <td>{currency(record.deductions)}</td>
                    <td>
                      <strong>{currency(record.netAmount)}</strong>
                    </td>
                    <td>
                      <span className={`dashboard-status ${record.status}`}>
                        {record.status}
                      </span>
                    </td>
                    <td>
                      <div className="dashboard-table-actions">
                        <button
                          type="button"
                          className="dashboard-small-button success"
                          onClick={() => toggleSalary(record)}
                        >
                          Mark {record.status === "paid" ? "pending" : "paid"}
                        </button>
                        <button
                          type="button"
                          className="dashboard-small-button danger"
                          onClick={() => deleteSalary(record)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!salaries.length && (
              <div className="dashboard-empty">No salary records created yet.</div>
            )}
          </div>
        </section>
      )}

      {activeTab === "reports" && (
        <section>
          <div className="dashboard-section-heading">
            <div>
              <h2>Reports &amp; export</h2>
              <p>Download data in CSV for Excel, or print this page and choose “Save as PDF”.</p>
            </div>
            <button type="button" className="dashboard-secondary-button" onClick={() => window.print()}>
              Print / Save as PDF
            </button>
          </div>
          <div className="dashboard-report-grid">
            <ReportCard title="Daily & monthly collection" value={currency(overview?.metrics?.accounts?.monthlyFeeCollection)} detail="Fee collection this month" onExport={() => downloadCsv("fee-collection.csv", [["Receipt", "Student", "Amount", "Method", "Date"], ...payments.filter((payment) => payment.status === "paid").map((payment) => [payment.receiptNumber, payment.student?.name, payment.amount, payment.method, isoDate(payment.paidAt)])])} />
            <ReportCard title="Pending fee report" value={currency(overview?.metrics?.fees?.outstanding)} detail={`${overview?.metrics?.accounts?.overdueInstallments || 0} installments overdue`} onExport={() => downloadCsv("pending-fees.csv", [["Student", "Course", "Payable", "Paid", "Outstanding", "Status"], ...fees.map((account) => [account.student?.name, account.course, account.payableAmount, account.paidAmount, account.outstandingAmount, account.status])])} />
            <ReportCard title="Income vs expense" value={currency(overview?.metrics?.accounts?.netBalance)} detail="Net balance this month" onExport={() => downloadCsv("income-expense.csv", [["Type", "Description", "Amount", "Date", "Status"], ...income.map((item) => ["Income", item.description, item.amount, isoDate(item.receivedAt), item.status]), ...expenses.map((item) => ["Expense", item.description, item.amount, isoDate(item.expenseDate), item.status])])} />
            <ReportCard title="Staff salary report" value={currency(overview?.metrics?.salaries?.pending?.amount)} detail="Current pending salaries" onExport={() => downloadCsv("staff-salaries.csv", [["Teacher", "Month", "Gross", "Bonus", "Deductions", "Net", "Status"], ...salaries.map((record) => [record.teacher?.name, record.month, record.grossAmount, record.bonus || 0, Number(record.deductions || 0) + Number(record.attendanceDeduction || 0) + Number(record.advanceSalary || 0), record.netAmount, record.status])])} />
          </div>
        </section>
      )}

      {activeTab === "enquiries" && (
        <section>
          <div className="dashboard-section-heading">
            <div>
              <h2>Admission enquiries</h2>
              <p>Messages submitted from the public landing page.</p>
            </div>
          </div>
          <div className="dashboard-table-wrap">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Contact</th>
                  <th>Course</th>
                  <th>Message</th>
                  <th>Received</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {enquiries.map((enquiry) => (
                  <tr key={enquiry._id}>
                    <td>
                      <strong>{enquiry.name}</strong>
                    </td>
                    <td>
                      {enquiry.phone}
                      <small>{enquiry.email || "No email"}</small>
                    </td>
                    <td>{enquiry.course || "General"}</td>
                    <td>{enquiry.message || "—"}</td>
                    <td>{date(enquiry.createdAt)}</td>
                    <td>
                      <select
                        className={`dashboard-status ${enquiry.status}`}
                        value={enquiry.status}
                        onChange={(event) =>
                          updateEnquiry(enquiry, event.target.value)
                        }
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="closed">Closed</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!enquiries.length && (
              <div className="dashboard-empty">No enquiries received yet.</div>
            )}
          </div>
        </section>
      )}

      {modal === "account" && (
        <AccountModal
          form={userForm}
          setForm={setUserForm}
          editing={Boolean(editingUserId)}
          saving={saving}
          onClose={() => setModal("")}
          onSubmit={saveAccount}
        />
      )}
      {modal === "fee" && (
        <FeeModal
          form={feeForm}
          setForm={setFeeForm}
          students={students}
          saving={saving}
          onClose={() => setModal("")}
          onSubmit={saveFeePlan}
        />
      )}
      {modal === "payment" && (
        <PaymentModal
          form={paymentForm}
          setForm={setPaymentForm}
          account={fees.find((account) => account._id === paymentForm.feeAccountId)}
          saving={saving}
          onClose={() => setModal("")}
          onSubmit={savePayment}
        />
      )}
      {modal === "expense" && (
        <ExpenseModal
          form={expenseForm}
          setForm={setExpenseForm}
          saving={saving}
          onClose={() => setModal("")}
          onSubmit={saveExpense}
        />
      )}
      {modal === "income" && (
        <IncomeModal
          form={incomeForm}
          setForm={setIncomeForm}
          saving={saving}
          onClose={() => setModal("")}
          onSubmit={saveIncome}
        />
      )}
      {modal === "salary" && (
        <SalaryModal
          form={salaryForm}
          setForm={setSalaryForm}
          teachers={teachers}
          saving={saving}
          onClose={() => setModal("")}
          onSubmit={saveSalary}
        />
      )}
    </DashboardLayout>
  );
}

function AccountSection({
  role,
  users,
  search,
  setSearch,
  onAdd,
  onEdit,
  onToggle,
  onResetPassword,
  onDelete,
}) {
  const plural = role === "student" ? "Students" : "Teachers";
  return (
    <section>
      <div className="dashboard-toolbar">
        <div>
          <h2>{plural}</h2>
        </div>
        <div className="dashboard-toolbar-controls">
          <input
            className="dashboard-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={`Search ${plural.toLowerCase()}...`}
          />
          <button type="button" className="dashboard-primary-button" onClick={onAdd}>
            <FaPlus />
            Add {role}
          </button>
        </div>
      </div>
      <div className="dashboard-table-wrap">
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>{role === "student" ? "Student" : "Teacher"}</th>
              <th>Contact</th>
              <th>{role === "student" ? "Course & batch" : "Subjects"}</th>
              <th>{role === "student" ? "Admission no." : "Employee ID"}</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <strong>{user.name}</strong>
                  <small>Joined {date(user.createdAt)}</small>
                </td>
                <td>
                  {user.email}
                  <small>{user.phone || "No phone"}</small>
                </td>
                <td>
                  {role === "student"
                    ? `${user.course || "Course not set"} · ${user.batch || "No batch"}`
                    : (user.subjects || []).join(", ") || "Subjects not set"}
                </td>
                <td>{user.admissionNumber || user.employeeId}</td>
                <td>
                  <span
                    className={`dashboard-status ${user.isActive ? "active" : "inactive"}`}
                  >
                    {user.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td>
                  <div className="dashboard-table-actions">
                    <button
                      type="button"
                      className="dashboard-small-button"
                      onClick={() => onEdit(user)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className={`dashboard-small-button ${user.isActive ? "warning" : "success"}`}
                      onClick={() => onToggle(user)}
                    >
                      {user.isActive ? "Deactivate" : "Activate"}
                    </button>
                    <button
                      type="button"
                      className="dashboard-small-button"
                      onClick={() => onResetPassword(user)}
                    >
                      Password
                    </button>
                    <button
                      type="button"
                      className="dashboard-small-button danger"
                      onClick={() => onDelete(user)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!users.length && (
          <div className="dashboard-empty">No {plural.toLowerCase()} found.</div>
        )}
      </div>
    </section>
  );
}

function ModalFrame({ eyebrow, title, onClose, children }) {
  return (
    <div className="dashboard-modal-layer">
      <div className="dashboard-modal" role="dialog" aria-modal="true">
        <div className="dashboard-modal-heading">
          <div>
            <p>{eyebrow}</p>
            <h2>{title}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close form">
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function AccountModal({ form, setForm, editing, saving, onClose, onSubmit }) {
  const update = (field, value) =>
    setForm((current) => ({ ...current, [field]: value }));
  const student = form.role === "student";

  return (
    <ModalFrame
      eyebrow={editing ? "Edit academy account" : "Administrator-created access"}
      title={`${editing ? "Update" : "Add"} ${form.role}`}
      onClose={onClose}
    >
      <form className="dashboard-form" onSubmit={onSubmit}>
        <label>
          Full name
          <input
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            required
          />
        </label>
        <label>
          Email address
          <input
            type="email"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            required
          />
        </label>
        <label>
          Mobile number
          <input
            value={form.phone}
            onChange={(event) => update("phone", event.target.value)}
          />
        </label>
        {!editing && (
          <label>
            Login password
            <input
              type="text"
              minLength="8"
              value={form.password}
              onChange={(event) => update("password", event.target.value)}
              placeholder="Leave blank to auto-generate"
            />
          </label>
        )}
        {student ? (
          <>
            <label>
              Admission number
              <input
                value={form.admissionNumber}
                onChange={(event) => update("admissionNumber", event.target.value)}
                placeholder="Auto-generated if blank"
              />
            </label>
            <label>
              Course
              <select
                value={form.course}
                onChange={(event) => update("course", event.target.value)}
              >
                <option value="">Select course</option>
                <option>MHT-CET</option>
                <option>NEET</option>
                <option>JEE</option>
                <option>Foundation</option>
              </select>
            </label>
            <label>
              Batch
              <input
                value={form.batch}
                onChange={(event) => update("batch", event.target.value)}
                placeholder="Morning / Evening / A1"
              />
            </label>
            <label>
              Guardian name
              <input
                value={form.guardianName}
                onChange={(event) => update("guardianName", event.target.value)}
              />
            </label>
            <label>
              Guardian mobile
              <input
                value={form.guardianPhone}
                onChange={(event) => update("guardianPhone", event.target.value)}
              />
            </label>
            <label>
              Parent email for fee reminders
              <input
                type="email"
                value={form.guardianEmail}
                onChange={(event) => update("guardianEmail", event.target.value)}
              />
            </label>
          </>
        ) : (
          <>
            <label>
              Employee ID
              <input
                value={form.employeeId}
                onChange={(event) => update("employeeId", event.target.value)}
                placeholder="Auto-generated if blank"
              />
            </label>
            <label>
              Subjects
              <input
                value={form.subjects}
                onChange={(event) => update("subjects", event.target.value)}
                placeholder="Physics, Chemistry"
              />
            </label>
            <label>
              Qualification
              <input
                value={form.qualification}
                onChange={(event) => update("qualification", event.target.value)}
              />
            </label>
            <label>
              Designation
              <input
                value={form.designation}
                onChange={(event) => update("designation", event.target.value)}
                placeholder="Physics Faculty / Counsellor"
              />
            </label>
            <label>
              Experience (years)
              <input
                type="number"
                min="0"
                value={form.experienceYears}
                onChange={(event) => update("experienceYears", event.target.value)}
              />
            </label>
            <label>
              Joining date
              <input
                type="date"
                value={form.joiningDate}
                onChange={(event) => update("joiningDate", event.target.value)}
              />
            </label>
            <label>
              Monthly salary
              <input
                type="number"
                min="0"
                value={form.monthlySalary}
                onChange={(event) => update("monthlySalary", event.target.value)}
              />
            </label>
          </>
        )}
        <div className="dashboard-form-actions">
          <button type="button" className="dashboard-secondary-button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="dashboard-primary-button" disabled={saving}>
            {saving ? "Saving..." : editing ? "Save changes" : "Create account"}
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}

function FeeModal({ form, setForm, students, saving, onClose, onSubmit }) {
  const update = (field, value) =>
    setForm((current) => ({ ...current, [field]: value }));
  const resetSchedule = (changes = {}) =>
    setForm((current) => {
      const next = { ...current, ...changes };
      return { ...next, installments: feeInstallments(next) };
    });
  const updateInstallment = (index, field, value) =>
    setForm((current) => ({
      ...current,
      installments: (current.installments.length
        ? current.installments
        : feeInstallments(current)
      ).map((installment, installmentIndex) =>
        installmentIndex === index ? { ...installment, [field]: value } : installment,
      ),
    }));
  return (
    <ModalFrame eyebrow="Fees & installments" title="Assign student fee plan" onClose={onClose}>
      <form className="dashboard-form" onSubmit={onSubmit}>
        <label className="full-width">
          Student
          <select
            value={form.studentId}
            onChange={(event) => {
              const selected = students.find((item) => item.id === event.target.value);
              setForm((current) => ({
                ...current,
                studentId: event.target.value,
                course: selected?.course || current.course,
              }));
            }}
            required
          >
            <option value="">Select student</option>
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.name} · {student.admissionNumber}
              </option>
            ))}
          </select>
        </label>
        <label>
          Academic year
          <input
            value={form.academicYear}
            onChange={(event) => update("academicYear", event.target.value)}
            required
          />
        </label>
        <label>
          Course
          <input
            value={form.course}
            onChange={(event) => update("course", event.target.value)}
            required
          />
        </label>
        <label>
          Total fee
          <input
            type="number"
            min="1"
            value={form.baseFee}
            onChange={(event) => resetSchedule({ baseFee: event.target.value })}
            required
          />
        </label>
        <label>
          Discount
          <input
            type="number"
            min="0"
            value={form.discount}
            onChange={(event) => resetSchedule({ discount: event.target.value })}
          />
        </label>
        <label>
          Payment plan
          <select
            value={form.paymentPlan}
            onChange={(event) =>
              event.target.value === "emi"
                ? resetSchedule({ paymentPlan: "emi" })
                : update("paymentPlan", "one_time")
            }
          >
            <option value="one_time">One-time payment</option>
            <option value="emi">EMI / installments</option>
          </select>
        </label>
        <label>
          Number of installments
          <input
            type="number"
            min="1"
            max="24"
            disabled={form.paymentPlan !== "emi"}
            value={form.paymentPlan === "emi" ? form.installmentCount : "1"}
            onChange={(event) => resetSchedule({ installmentCount: event.target.value })}
          />
        </label>
        <label>
          First due date
          <input
            type="date"
            value={form.firstDueDate}
            onChange={(event) => resetSchedule({ firstDueDate: event.target.value })}
            required
          />
        </label>
        {form.paymentPlan === "emi" && (
          <div className="dashboard-installment-editor full-width">
            <div className="dashboard-inline-heading">
              <div>
                <strong>Installment amounts &amp; due dates</strong>
                <span>Amounts must total {currency(Math.max(0, Number(form.baseFee || 0) - Number(form.discount || 0)))}</span>
              </div>
              <button type="button" className="dashboard-small-button" onClick={() => resetSchedule()}>
                Split equally
              </button>
            </div>
            {(form.installments.length ? form.installments : feeInstallments(form)).map((installment, index) => (
              <div className="dashboard-installment-row" key={`${installment.label}-${index}`}>
                <input
                  aria-label={`Installment ${index + 1} label`}
                  value={installment.label}
                  onChange={(event) => updateInstallment(index, "label", event.target.value)}
                />
                <input
                  aria-label={`Installment ${index + 1} amount`}
                  type="number"
                  min="1"
                  step="0.01"
                  value={installment.amount}
                  onChange={(event) => updateInstallment(index, "amount", event.target.value)}
                />
                <input
                  aria-label={`Installment ${index + 1} due date`}
                  type="date"
                  value={installment.dueDate}
                  onChange={(event) => updateInstallment(index, "dueDate", event.target.value)}
                />
              </div>
            ))}
          </div>
        )}
        <label className="full-width">
          Notes
          <textarea
            value={form.notes}
            onChange={(event) => update("notes", event.target.value)}
          />
        </label>
        <div className="dashboard-form-actions">
          <button type="button" className="dashboard-secondary-button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="dashboard-primary-button" disabled={saving}>
            {saving ? "Saving..." : "Save fee plan"}
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}

function SalaryModal({ form, setForm, teachers, saving, onClose, onSubmit }) {
  const update = (field, value) =>
    setForm((current) => ({ ...current, [field]: value }));
  return (
    <ModalFrame eyebrow="Staff finance" title="Add monthly salary record" onClose={onClose}>
      <form className="dashboard-form" onSubmit={onSubmit}>
        <label className="full-width">
          Teacher
          <select
            value={form.teacherId}
            onChange={(event) => {
              const selected = teachers.find((item) => item.id === event.target.value);
              setForm((current) => ({
                ...current,
                teacherId: event.target.value,
                grossAmount: selected?.monthlySalary || current.grossAmount,
              }));
            }}
            required
          >
            <option value="">Select teacher</option>
            {teachers.map((teacher) => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.name} · {teacher.employeeId}
              </option>
            ))}
          </select>
        </label>
        <label>
          Salary month
          <input
            type="month"
            value={form.month}
            onChange={(event) => update("month", event.target.value)}
            required
          />
        </label>
        <label>
          Gross salary
          <input
            type="number"
            min="0"
            value={form.grossAmount}
            onChange={(event) => update("grossAmount", event.target.value)}
            required
          />
        </label>
        <label>
          Deductions
          <input
            type="number"
            min="0"
            value={form.deductions}
            onChange={(event) => update("deductions", event.target.value)}
          />
        </label>
        <label>
          Attendance deduction
          <input
            type="number"
            min="0"
            value={form.attendanceDeduction}
            onChange={(event) => update("attendanceDeduction", event.target.value)}
          />
        </label>
        <label>
          Bonus / incentive
          <input
            type="number"
            min="0"
            value={form.bonus}
            onChange={(event) => update("bonus", event.target.value)}
          />
        </label>
        <label>
          Advance salary
          <input
            type="number"
            min="0"
            value={form.advanceSalary}
            onChange={(event) => update("advanceSalary", event.target.value)}
          />
        </label>
        <label>
          Salary due date
          <input
            type="date"
            value={form.dueDate}
            onChange={(event) => update("dueDate", event.target.value)}
          />
        </label>
        <label>
          Status
          <select
            value={form.status}
            onChange={(event) => update("status", event.target.value)}
          >
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
          </select>
        </label>
        <label>
          Payment method
          <select
            value={form.paymentMethod}
            onChange={(event) => update("paymentMethod", event.target.value)}
          >
            <option value="bank_transfer">Bank transfer</option>
            <option value="upi">UPI</option>
            <option value="cash">Cash</option>
            <option value="cheque">Cheque</option>
          </select>
        </label>
        <label>
          Transaction reference
          <input
            value={form.transactionReference}
            onChange={(event) => update("transactionReference", event.target.value)}
          />
        </label>
        <label className="full-width">
          Notes
          <textarea
            value={form.notes}
            onChange={(event) => update("notes", event.target.value)}
          />
        </label>
        <div className="dashboard-form-actions">
          <button type="button" className="dashboard-secondary-button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="dashboard-primary-button" disabled={saving}>
            {saving ? "Saving..." : "Save salary record"}
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}

function FinanceEntriesSection({ title, subtitle, buttonLabel, entries, kind, onAdd, onCancel }) {
  const isIncome = kind === "income";
  const dateField = isIncome ? "receivedAt" : "expenseDate";
  return (
    <section>
      <div className="dashboard-section-heading">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        <button type="button" className="dashboard-primary-button" onClick={onAdd}>
          <FaPlus />
          {buttonLabel}
        </button>
      </div>
      <div className="dashboard-table-wrap">
        <table className="dashboard-table">
          <thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Amount</th><th>Mode / reference</th><th>Added by</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry._id}>
                <td>{date(entry[dateField])}</td>
                <td>{entry.category?.replaceAll("_", " ")}</td>
                <td><strong>{entry.description}</strong><small>{entry.notes || "No notes"}</small></td>
                <td><strong>{isIncome ? "+" : "−"}{currency(entry.amount)}</strong></td>
                <td>{entry.paymentMethod?.replaceAll("_", " ")}<small>{entry.referenceNumber || entry.receiptNumber || "No reference"}</small></td>
                <td>{entry.createdBy?.name || "Academy admin"}</td>
                <td><span className={`dashboard-status ${entry.status}`}>{entry.status}</span></td>
                <td><button type="button" className="dashboard-small-button danger" disabled={entry.status === "cancelled"} onClick={() => onCancel(kind, entry)}>Cancel</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!entries.length && <div className="dashboard-empty">No {isIncome ? "other income" : "expenses"} recorded yet.</div>}
      </div>
    </section>
  );
}

function ReportCard({ title, value, detail, onExport }) {
  return (
    <article className="dashboard-report-card">
      <span>{title}</span>
      <strong>{value}</strong>
      <p>{detail}</p>
      <button type="button" className="dashboard-small-button" onClick={onExport}>Download CSV (Excel)</button>
    </article>
  );
}

const readAttachment = (file, onLoad) => {
  if (!file) return;
  if (file.size > 2.5 * 1024 * 1024) {
    window.alert("Please choose a file smaller than 2.5 MB.");
    return;
  }
  const reader = new FileReader();
  reader.onload = () => onLoad({ fileName: file.name, fileType: file.type, dataUrl: reader.result });
  reader.readAsDataURL(file);
};

function PaymentModal({ form, setForm, account, saving, onClose, onSubmit }) {
  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const installments = account?.installments || [];
  const selectedInstallment = installments.find((item) => item._id === form.installmentId);
  return (
    <ModalFrame eyebrow="Fee collection" title={`Record payment${account?.student?.name ? ` · ${account.student.name}` : ""}`} onClose={onClose}>
      <form className="dashboard-form" onSubmit={onSubmit}>
        <label className="full-width">
          Apply payment to installment
          <select
            value={form.installmentId}
            onChange={(event) => {
              const installment = installments.find((item) => item._id === event.target.value);
              setForm((current) => ({
                ...current,
                installmentId: event.target.value,
                amount: String(Math.max(0, Number(installment?.amount || 0) - Number(installment?.paidAmount || 0))),
              }));
            }}
            required
          >
            {installments.filter((item) => item.status !== "paid").map((installment) => (
              <option key={installment._id} value={installment._id}>
                {installment.label} · {currency(Math.max(0, Number(installment.amount) - Number(installment.paidAmount)))} due {date(installment.dueDate)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Amount received
          <input type="number" min="1" max={Math.max(0, Number(selectedInstallment?.amount || 0) - Number(selectedInstallment?.paidAmount || 0))} step="0.01" value={form.amount} onChange={(event) => update("amount", event.target.value)} required />
        </label>
        <label>
          Payment mode
          <select value={form.method} onChange={(event) => update("method", event.target.value)}>
            <option value="cash">Cash</option><option value="upi">UPI</option><option value="card">Card</option><option value="bank_transfer">Bank transfer</option><option value="cheque">Cheque</option>
          </select>
        </label>
        <label>
          Payment date
          <input type="date" value={form.paymentDate} onChange={(event) => update("paymentDate", event.target.value)} required />
        </label>
        <label>
          Transaction / reference number
          <input value={form.transactionReference} onChange={(event) => update("transactionReference", event.target.value)} placeholder="UPI ID, cheque no., bank ref." />
        </label>
        <label className="full-width">
          Payment proof (optional, max 2.5 MB)
          <input type="file" accept="image/*,.pdf" onChange={(event) => readAttachment(event.target.files?.[0], (proof) => update("proof", proof))} />
          {form.proof?.fileName && <small className="dashboard-file-name">Attached: {form.proof.fileName}</small>}
        </label>
        <label className="full-width">
          Notes
          <textarea value={form.notes} onChange={(event) => update("notes", event.target.value)} placeholder="Optional collection note" />
        </label>
        <div className="dashboard-form-actions"><button type="button" className="dashboard-secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="dashboard-primary-button" disabled={saving}>{saving ? "Recording..." : "Record payment & generate receipt"}</button></div>
      </form>
    </ModalFrame>
  );
}

function ExpenseModal({ form, setForm, saving, onClose, onSubmit }) {
  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  return (
    <ModalFrame eyebrow="Expense management" title="Record an expense" onClose={onClose}>
      <form className="dashboard-form" onSubmit={onSubmit}>
        <label><span>Category</span><select value={form.category} onChange={(event) => update("category", event.target.value)}><option value="rent">Rent</option><option value="electricity">Electricity bill</option><option value="internet">Internet</option><option value="staff_salary">Staff salary</option><option value="marketing">Marketing</option><option value="stationery">Stationery</option><option value="maintenance">Maintenance</option><option value="software">Software subscription</option><option value="other">Other</option></select></label>
        <label><span>Expense date</span><input type="date" value={form.expenseDate} onChange={(event) => update("expenseDate", event.target.value)} required /></label>
        <label className="full-width"><span>Description</span><input value={form.description} onChange={(event) => update("description", event.target.value)} placeholder="e.g. August classroom rent" required /></label>
        <label><span>Amount</span><input type="number" min="1" value={form.amount} onChange={(event) => update("amount", event.target.value)} required /></label>
        <label><span>Payment mode</span><select value={form.paymentMethod} onChange={(event) => update("paymentMethod", event.target.value)}><option value="cash">Cash</option><option value="upi">UPI</option><option value="card">Card</option><option value="bank_transfer">Bank transfer</option><option value="cheque">Cheque</option></select></label>
        <label><span>Reference number</span><input value={form.referenceNumber} onChange={(event) => update("referenceNumber", event.target.value)} /></label>
        <label><span>Receipt upload (optional)</span><input type="file" accept="image/*,.pdf" onChange={(event) => readAttachment(event.target.files?.[0], (receipt) => update("receipt", receipt))} />{form.receipt?.fileName && <small className="dashboard-file-name">Attached: {form.receipt.fileName}</small>}</label>
        <label className="full-width"><span>Notes</span><textarea value={form.notes} onChange={(event) => update("notes", event.target.value)} /></label>
        <div className="dashboard-form-actions"><button type="button" className="dashboard-secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="dashboard-primary-button" disabled={saving}>{saving ? "Saving..." : "Record expense"}</button></div>
      </form>
    </ModalFrame>
  );
}

function IncomeModal({ form, setForm, saving, onClose, onSubmit }) {
  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  return (
    <ModalFrame eyebrow="Income management" title="Record other income" onClose={onClose}>
      <form className="dashboard-form" onSubmit={onSubmit}>
        <label><span>Income category</span><select value={form.category} onChange={(event) => update("category", event.target.value)}><option value="admission_charge">Admission charges</option><option value="exam_fee">Exam fees</option><option value="study_material">Study material fees</option><option value="workshop">Workshop income</option><option value="certification">Certification fees</option><option value="other">Other income</option></select></label>
        <label><span>Received date</span><input type="date" value={form.receivedAt} onChange={(event) => update("receivedAt", event.target.value)} required /></label>
        <label className="full-width"><span>Description</span><input value={form.description} onChange={(event) => update("description", event.target.value)} placeholder="e.g. NEET mock-test workshop" required /></label>
        <label><span>Amount</span><input type="number" min="1" value={form.amount} onChange={(event) => update("amount", event.target.value)} required /></label>
        <label><span>Payment mode</span><select value={form.paymentMethod} onChange={(event) => update("paymentMethod", event.target.value)}><option value="cash">Cash</option><option value="upi">UPI</option><option value="card">Card</option><option value="bank_transfer">Bank transfer</option><option value="cheque">Cheque</option></select></label>
        <label><span>Receipt number</span><input value={form.receiptNumber} onChange={(event) => update("receiptNumber", event.target.value)} /></label>
        <label><span>Reference number</span><input value={form.referenceNumber} onChange={(event) => update("referenceNumber", event.target.value)} /></label>
        <label className="full-width"><span>Notes</span><textarea value={form.notes} onChange={(event) => update("notes", event.target.value)} /></label>
        <div className="dashboard-form-actions"><button type="button" className="dashboard-secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="dashboard-primary-button" disabled={saving}>{saving ? "Saving..." : "Record income"}</button></div>
      </form>
    </ModalFrame>
  );
}

export default AdminDashboard;
