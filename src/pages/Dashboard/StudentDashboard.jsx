import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FaCheckCircle,
  FaClipboardCheck,
  FaClock,
  FaCreditCard,
  FaFileInvoice,
  FaGraduationCap,
  FaHistory,
  FaPlay,
  FaRupeeSign,
  FaSync,
  FaWallet,
} from "react-icons/fa";

import { api, messageFromError } from "../../config/api";
import { useAuth } from "../../context/authState";
import DashboardLayout from "./DashboardLayout";

const navigation = [
  { id: "overview", label: "Fee overview", icon: <FaGraduationCap /> },
  { id: "installments", label: "Installments", icon: <FaFileInvoice /> },
  { id: "payments", label: "Payment history", icon: <FaHistory /> },
  { id: "tests", label: "My tests", icon: <FaClipboardCheck /> },
  { id: "results", label: "Test results", icon: <FaCheckCircle /> },
];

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

const loadRazorpayCheckout = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

function StudentDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [account, setAccount] = useState(null);
  const [payments, setPayments] = useState([]);
  const [razorpayConfigured, setRazorpayConfigured] = useState(false);
  const [tests, setTests] = useState([]);
  const [results, setResults] = useState([]);
  const [exam, setExam] = useState(null);
  const [testAnswers, setTestAnswers] = useState({});
  const [submittingTest, setSubmittingTest] = useState(false);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [dashboardResult, testsResult, resultsResult] = await Promise.all([
        api.get("/student/dashboard"),
        api.get("/student/tests"),
        api.get("/student/test-results"),
      ]);
      const { data } = dashboardResult;
      setAccount(data.account);
      setPayments(data.payments || []);
      setRazorpayConfigured(Boolean(data.razorpayConfigured));
      setTests(testsResult.data.tests || []);
      setResults(resultsResult.data.results || []);
    } catch (requestError) {
      setError(messageFromError(requestError, "Fee dashboard could not be loaded."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const startTest = async (test) => {
    setError(""); setNotice("");
    try {
      const { data } = await api.get(`/student/tests/${test._id}`);
      if (data.result?.status === "submitted") {
        setNotice("This test is already submitted. See Test results.");
        setActiveTab("results");
        return;
      }
      setExam(data);
      setTestAnswers(Object.fromEntries((data.result?.answers || []).map((answer) => [answer.question, answer.selectedAnswer])));
      setActiveTab("exam");
    } catch (requestError) { setError(messageFromError(requestError, "Test could not be opened.")); }
  };

  const submitTest = async () => {
    if (!exam || !window.confirm("Submit this test? You cannot change answers after submission.")) return;
    setSubmittingTest(true); setError("");
    try {
      const answers = exam.test.questions.map((question) => ({ questionId: question._id, selectedAnswer: testAnswers[question._id] || "" }));
      const { data } = await api.post(`/student/tests/${exam.test._id}/submit`, { answers });
      setNotice(`${data.message} Score: ${data.result.score}/${data.result.totalMarks}`);
      setExam(null); await loadDashboard(); setActiveTab("results");
    } catch (requestError) { setError(messageFromError(requestError, "Test could not be submitted.")); }
    finally { setSubmittingTest(false); }
  };

  const nextInstallment = useMemo(
    () => account?.installments?.find((item) => item.status !== "paid") || null,
    [account],
  );

  const payInstallment = async (installment) => {
    setPayingId(installment._id);
    setError("");
    setNotice("");
    try {
      const checkoutLoaded = await loadRazorpayCheckout();
      if (!checkoutLoaded) {
        throw new Error("Razorpay checkout could not be loaded.");
      }

      const { data } = await api.post("/student/payments/create-order", {
        installmentId: installment._id,
      });

      const checkout = new window.Razorpay({
        key: data.keyId,
        amount: data.order.amount,
        currency: data.order.currency,
        name: "Achievers Academy",
        description: `${installment.label} fee payment`,
        order_id: data.order.id,
        prefill: data.student,
        theme: { color: "#075fa8" },
        handler: async (response) => {
          try {
            const verification = await api.post("/student/payments/verify", {
              paymentRecordId: data.paymentRecordId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            setNotice(verification.data.message);
            await loadDashboard();
          } catch (verificationError) {
            setError(messageFromError(verificationError, "Payment verification failed."));
          } finally {
            setPayingId("");
          }
        },
        modal: {
          ondismiss: () => setPayingId(""),
        },
      });
      checkout.on("payment.failed", (response) => {
        setError(
          response.error?.description || "Payment failed. Please try again.",
        );
        setPayingId("");
      });
      checkout.open();
    } catch (requestError) {
      setError(
        requestError.response
          ? messageFromError(requestError)
          : requestError.message || "Payment could not be started.",
      );
      setPayingId("");
    }
  };

  const metrics = [
    {
      label: "Course fee",
      value: currency(account?.payableAmount),
      detail: account?.academicYear || "Fee plan not assigned",
      icon: <FaWallet />,
    },
    {
      label: "Amount paid",
      value: currency(account?.paidAmount),
      detail: `${payments.length} verified payments`,
      icon: <FaCheckCircle />,
    },
    {
      label: "Outstanding",
      value: currency(account?.outstandingAmount),
      detail: account?.status || "No fee account",
      icon: <FaRupeeSign />,
    },
    {
      label: "Next due",
      value: nextInstallment
        ? currency(nextInstallment.amount - nextInstallment.paidAmount)
        : currency(0),
      detail: nextInstallment ? date(nextInstallment.dueDate) : "All clear",
      icon: <FaClock />,
    },
  ];

  return (
    <DashboardLayout
      title="Student fee portal"
      subtitle={`${user?.course || "Course"} · ${user?.batch || "Batch not assigned"}`}
      navigation={navigation}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {notice && <div className="dashboard-notice">{notice}</div>}
      {error && <div className="dashboard-notice error">{error}</div>}

      {activeTab === "overview" && (
        <>
          <div className="dashboard-section-heading">
            <div>
              <h2>Hello, {user?.name}</h2>
              <p>
                Admission no. {user?.admissionNumber || "not assigned"} · Track
                your academy fee in one place.
              </p>
            </div>
            <button
              type="button"
              className="dashboard-secondary-button"
              onClick={loadDashboard}
              disabled={loading}
            >
              <FaSync />
              Refresh
            </button>
          </div>

          <div className="dashboard-metrics">
            {metrics.map((metric) => (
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
                <h3>Next installment</h3>
                <span>{account?.paymentPlan === "emi" ? "EMI plan" : "One-time plan"}</span>
              </div>
              {nextInstallment ? (
                <div className="dashboard-list-item">
                  <span>
                    <strong>{nextInstallment.label}</strong>
                    Due {date(nextInstallment.dueDate)}
                  </span>
                  <strong>
                    {currency(nextInstallment.amount - nextInstallment.paidAmount)}
                  </strong>
                </div>
              ) : (
                <div className="dashboard-empty">
                  {account ? "All installments are paid." : "Fee plan is not assigned yet."}
                </div>
              )}
            </section>

            <section className="dashboard-panel">
              <div className="dashboard-panel-heading">
                <h3>Online payment</h3>
                <span>Powered by Razorpay</span>
              </div>
              <p style={{ color: "#718797", fontSize: 13, lineHeight: 1.7 }}>
                {razorpayConfigured
                  ? "Use the secure Pay Now option beside any pending installment."
                  : "Online payment is currently unavailable. Contact the academy for offline payment."}
              </p>
            </section>
          </div>
        </>
      )}

      {activeTab === "installments" && (
        <section>
          <div className="dashboard-section-heading">
            <div>
              <h2>Installment schedule</h2>
              <p>Due dates and payment status for your current fee plan.</p>
            </div>
          </div>
          <div className="installment-grid">
            {(account?.installments || []).map((installment) => (
              <article className="installment-card" key={installment._id}>
                <div className="installment-card-head">
                  <h3>{installment.label}</h3>
                  <span className={`dashboard-status ${installment.status}`}>
                    {installment.status}
                  </span>
                </div>
                <strong className="installment-amount">
                  {currency(installment.amount - installment.paidAmount)}
                </strong>
                <p>
                  Total {currency(installment.amount)} · Due {date(installment.dueDate)}
                </p>
                {installment.status !== "paid" && (
                  <button
                    type="button"
                    className="dashboard-primary-button"
                    onClick={() => payInstallment(installment)}
                    disabled={!razorpayConfigured || payingId === installment._id}
                  >
                    <FaCreditCard />
                    {payingId === installment._id ? "Opening payment..." : "Pay now"}
                  </button>
                )}
              </article>
            ))}
          </div>
          {!account?.installments?.length && (
            <div className="dashboard-empty">No installments assigned yet.</div>
          )}
        </section>
      )}

      {activeTab === "payments" && (
        <section>
          <div className="dashboard-section-heading">
            <div>
              <h2>Payment history</h2>
              <p>Verified online and administrator-recorded payments.</p>
            </div>
          </div>
          <div className="dashboard-table-wrap">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Receipt</th>
                  <th>Date</th>
                  <th>Method</th>
                  <th>Transaction reference</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment._id}>
                    <td>
                      <strong>{payment.receiptNumber || "Pending receipt"}</strong>
                    </td>
                    <td>{date(payment.paidAt)}</td>
                    <td>{payment.method.replaceAll("_", " ")}</td>
                    <td>
                      {payment.razorpayPaymentId ||
                        payment.transactionReference ||
                        "—"}
                    </td>
                    <td>
                      <strong>{currency(payment.amount)}</strong>
                    </td>
                    <td>
                      <span className="dashboard-status paid">Paid</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!payments.length && (
              <div className="dashboard-empty">No payments recorded yet.</div>
            )}
          </div>
        </section>
      )}

      {activeTab === "tests" && (
        <section>
          <div className="dashboard-section-heading"><div><h2>My assigned tests</h2><p>Only tests published to your batch are visible here.</p></div></div>
          <div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Test</th><th>Subject</th><th>Date</th><th>Questions</th><th>Marks</th><th>Action</th></tr></thead><tbody>{tests.map((test) => <tr key={test._id}><td><strong>{test.name}</strong><small>{test.chapter || "General syllabus"}</small></td><td>{test.subject}</td><td>{date(test.examDate)}</td><td>{test.questionCount}</td><td>{test.totalMarks}</td><td>{test.result?.status === "submitted" ? <span className="dashboard-status paid">Submitted</span> : <button type="button" className="dashboard-small-button" onClick={() => startTest(test)}><FaPlay /> Start test</button>}</td></tr>)}</tbody></table>{!tests.length && <div className="dashboard-empty">No published tests for your batch yet.</div>}</div>
        </section>
      )}

      {activeTab === "exam" && (
        <section>
          {!exam ? <div className="dashboard-empty">Choose a test from My tests.</div> : <><div className="dashboard-section-heading"><div><h2>{exam.test.name}</h2><p>{exam.test.subject} · {exam.test.durationMinutes} minutes · Negative marking {exam.test.negativeMarking || 0}</p></div><button type="button" className="dashboard-secondary-button" onClick={() => { setExam(null); setActiveTab("tests"); }}>Exit test</button></div>{exam.test.instructions && <div className="dashboard-notice">{exam.test.instructions}</div>}<div className="dashboard-list">{exam.test.questions.map((question, index) => <article className="dashboard-panel" key={question._id}><div className="dashboard-panel-heading"><h3>Q{index + 1}. {question.question}</h3><span>{question.marks} mark</span></div><div className="dashboard-form">{question.options.map((option) => <label key={option.key}><input type="radio" name={question._id} checked={testAnswers[question._id] === option.key} onChange={() => setTestAnswers((current) => ({ ...current, [question._id]: option.key }))} /> {option.key}. {option.text}</label>)}</div></article>)}</div><div className="dashboard-form-actions"><button type="button" className="dashboard-primary-button" onClick={submitTest} disabled={submittingTest}>{submittingTest ? "Submitting..." : "Submit test"}</button></div></>}
        </section>
      )}

      {activeTab === "results" && (
        <section><div className="dashboard-section-heading"><div><h2>Test results</h2><p>Your submitted tests and scored answers.</p></div></div><div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Test</th><th>Subject</th><th>Score</th><th>Correct</th><th>Wrong</th><th>Submitted</th></tr></thead><tbody>{results.map((result) => <tr key={result._id}><td><strong>{result.test?.name || "Test"}</strong><small>{result.test?.chapter || "General syllabus"}</small></td><td>{result.test?.subject}</td><td><strong>{result.score}/{result.totalMarks}</strong></td><td>{result.correctAnswers}</td><td>{result.wrongAnswers}</td><td>{date(result.submittedAt)}</td></tr>)}</tbody></table>{!results.length && <div className="dashboard-empty">No test results available yet.</div>}</div></section>
      )}
    </DashboardLayout>
  );
}

export default StudentDashboard;
