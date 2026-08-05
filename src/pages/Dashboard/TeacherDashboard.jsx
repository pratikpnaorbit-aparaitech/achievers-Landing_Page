import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FaCheckCircle,
  FaChalkboardTeacher,
  FaClock,
  FaHistory,
  FaPlus,
  FaRupeeSign,
  FaSync,
  FaUserGraduate,
  FaUsers,
  FaWallet,
  FaMagic,
} from "react-icons/fa";

import { api, messageFromError } from "../../config/api";
import { useAuth } from "../../context/authState";
import DashboardLayout from "./DashboardLayout";

const navigation = [
  { id: "overview", label: "My batches", icon: <FaUsers /> },
  { id: "students", label: "Batch students", icon: <FaUserGraduate /> },
  { id: "tests", label: "Tests & question bank", icon: <FaMagic /> },
  { id: "salary", label: "Salary overview", icon: <FaChalkboardTeacher /> },
  { id: "history", label: "Salary history", icon: <FaHistory /> },
];

const currency = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value || 0));
const date = (value) => value ? new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";
const blankQuestion = (subject = "") => ({ question: "", subject, chapter: "", marks: "1", correctAnswer: "A", options: [{ key: "A", text: "" }, { key: "B", text: "" }, { key: "C", text: "" }, { key: "D", text: "" }] });

function TeacherDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [records, setRecords] = useState([]);
  const [batches, setBatches] = useState([]);
  const [tests, setTests] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [batchStudents, setBatchStudents] = useState([]);
  const [summary, setSummary] = useState({ total: 0, paid: 0, pending: 0 });
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [testModal, setTestModal] = useState(false);
  const [scanModal, setScanModal] = useState(false);
  const [reviewDraft, setReviewDraft] = useState(null);
  const [manualModal, setManualModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testForm, setTestForm] = useState({ name: "", batchId: "", subject: "", chapter: "", negativeMarking: "0", examDate: new Date().toISOString().slice(0, 16), durationMinutes: "60", instructions: "", description: "", questionIds: [] });
  const [scanForm, setScanForm] = useState({ subject: "", chapter: "", sourceName: "", text: "", imageData: "" });
  const [manualQuestion, setManualQuestion] = useState(blankQuestion());

  const loadDashboard = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [dashboardResult, testResult, questionResult] = await Promise.all([api.get("/teacher/dashboard"), api.get("/teacher/tests"), api.get("/teacher/question-bank")]);
      setRecords(dashboardResult.data.records || []);
      setSummary(dashboardResult.data.summary || { total: 0, paid: 0, pending: 0 });
      setBatches(dashboardResult.data.batches || []);
      setTests(testResult.data.tests || []);
      setQuestions(questionResult.data.questions || []);
    } catch (requestError) { setError(messageFromError(requestError, "Teacher workspace could not be loaded.")); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadDashboard(); }, [loadDashboard]);

  const openBatch = async (batch) => {
    try {
      const { data } = await api.get(`/teacher/batches/${batch._id}/students`);
      setSelectedBatch(data.batch); setBatchStudents(data.students || []); setActiveTab("students");
    } catch (requestError) { setError(messageFromError(requestError, "Students could not be loaded.")); }
  };

  const openTest = () => {
    const batch = batches[0];
    setTestForm({ name: "", batchId: batch?._id || "", subject: batch?.mySubjects?.[0] || "", chapter: "", negativeMarking: "0", examDate: new Date().toISOString().slice(0, 16), durationMinutes: "60", instructions: "", description: "", questionIds: [] });
    setTestModal(true);
  };

  const testBatch = batches.find((batch) => batch._id === testForm.batchId);
  const availableQuestions = useMemo(() => questions.filter((question) => question.subject === testForm.subject), [questions, testForm.subject]);
  const selectedQuestions = availableQuestions.filter((question) => testForm.questionIds.includes(question._id));
  const selectedMarks = selectedQuestions.reduce((total, question) => total + Number(question.marks || 0), 0);

  const saveTest = async (event, publish = false) => {
    event.preventDefault(); setSaving(true); setError("");
    try {
      const { data } = await api.post("/teacher/tests", { ...testForm, durationMinutes: Number(testForm.durationMinutes), negativeMarking: Number(testForm.negativeMarking || 0), publish });
      setNotice(data.message); setTestModal(false); await loadDashboard();
    } catch (requestError) { setError(messageFromError(requestError, "Test could not be saved.")); }
    finally { setSaving(false); }
  };

  const selectScanImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 3_600_000) {
      setError("Use a clear PNG, JPG or WEBP image under 3.6 MB."); return;
    }
    const reader = new FileReader();
    reader.onload = () => setScanForm((current) => ({ ...current, imageData: String(reader.result), sourceName: current.sourceName || file.name }));
    reader.readAsDataURL(file);
  };

  const createScanDraft = async (event) => {
    event.preventDefault(); setSaving(true); setError("");
    try {
      const { data } = await api.post("/teacher/smart-scans", scanForm);
      setReviewDraft(data.draft); setScanModal(false); setNotice(data.message);
    } catch (requestError) { setError(messageFromError(requestError, "Question scan could not be completed.")); }
    finally { setSaving(false); }
  };

  const updateReviewQuestion = (index, field, value, optionIndex = null) => {
    setReviewDraft((current) => ({ ...current, questions: current.questions.map((question, itemIndex) => {
      if (itemIndex !== index) return question;
      if (optionIndex !== null) return { ...question, options: question.options.map((option, currentIndex) => currentIndex === optionIndex ? { ...option, text: value } : option) };
      return { ...question, [field]: value };
    }) }));
  };

  const commitReview = async () => {
    setSaving(true); setError("");
    try {
      const { data } = await api.post(`/teacher/smart-scans/${reviewDraft._id}/commit`, { questions: reviewDraft.questions });
      setNotice(data.message); setReviewDraft(null); await loadDashboard();
    } catch (requestError) { setError(messageFromError(requestError, "Review could not be saved.")); }
    finally { setSaving(false); }
  };

  const saveManualQuestion = async (event) => {
    event.preventDefault(); setSaving(true); setError("");
    try {
      const { data } = await api.post("/teacher/question-bank", { ...manualQuestion, marks: Number(manualQuestion.marks) });
      setNotice(data.message); setManualModal(false); await loadDashboard();
    } catch (requestError) { setError(messageFromError(requestError, "Question could not be saved.")); }
    finally { setSaving(false); }
  };

  const latestRecord = records[0];
  const metrics = [
    { label: "Configured monthly salary", value: currency(user?.monthlySalary), detail: user?.employeeId || "Employee ID not assigned", icon: <FaWallet /> },
    { label: "Total paid", value: currency(summary.paid), detail: "Across available salary records", icon: <FaCheckCircle /> },
    { label: "Pending salary", value: currency(summary.pending), detail: `${records.filter((item) => item.status === "pending").length} pending records`, icon: <FaClock /> },
    { label: "Latest net salary", value: currency(latestRecord?.netAmount), detail: latestRecord?.month || "No salary record yet", icon: <FaRupeeSign /> },
  ];

  return <DashboardLayout title="Teacher workspace" subtitle={`${user?.employeeId || "Employee"} · ${(user?.subjects || []).join(", ") || "Subjects not assigned"}`} navigation={navigation} activeTab={activeTab} onTabChange={setActiveTab}>
    {notice && <div className="dashboard-notice">{notice}</div>}
    {error && <div className="dashboard-notice error">{error}</div>}

    {activeTab === "overview" && <><div className="dashboard-section-heading"><div><h2>Welcome, {user?.name}</h2><p>Only your assigned PCB/PCM batches and students are visible here.</p></div><button type="button" className="dashboard-secondary-button" onClick={loadDashboard} disabled={loading}><FaSync />Refresh</button></div><div className="dashboard-report-grid">{batches.map((batch) => <article className="dashboard-report-card" key={batch._id}><span>{batch.stream} · {batch.targetExam}</span><strong>{batch.name}</strong><p>{batch.schedule || "Schedule not set"} · {batch.studentCount} students<br />Subjects: {batch.mySubjects.join(", ")}</p><button type="button" className="dashboard-small-button" onClick={() => openBatch(batch)}>View students</button></article>)}</div>{!batches.length && <div className="dashboard-empty">No batches have been assigned to you yet.</div>}</>}

    {activeTab === "students" && <section><div className="dashboard-section-heading"><div><h2>{selectedBatch?.name || "Batch students"}</h2><p>Only students from your assigned batch are visible.</p></div></div><div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Roll</th><th>Student</th><th>Admission no.</th><th>Parent contact</th><th>Stream / exam</th></tr></thead><tbody>{batchStudents.map((student) => <tr key={student._id}><td>{student.rollNumber || "—"}</td><td><strong>{student.name}</strong><small>{student.phone || "No mobile"}</small></td><td>{student.admissionNumber}</td><td>{student.guardianName || "Parent"}<small>{student.guardianPhone || "No mobile"}</small></td><td>{student.stream} · {student.targetExam}</td></tr>)}</tbody></table>{!batchStudents.length && <div className="dashboard-empty">Choose a batch from My Batches to view students.</div>}</div></section>}

    {activeTab === "tests" && <section><div className="dashboard-section-heading"><div><h2>Tests & question bank</h2><p>Scan, verify and save questions first. Then create a test only for your assigned subject and batch.</p></div><div className="dashboard-form-actions"><button type="button" className="dashboard-secondary-button" onClick={() => { setScanForm({ subject: user?.subjects?.[0] || "", chapter: "", sourceName: "", text: "", imageData: "" }); setScanModal(true); }}><FaMagic /> Smart scanner</button><button type="button" className="dashboard-secondary-button" onClick={() => { setManualQuestion(blankQuestion(user?.subjects?.[0] || "")); setManualModal(true); }}><FaPlus /> Add question</button><button type="button" className="dashboard-primary-button" onClick={openTest}><FaPlus /> Create test</button></div></div><div className="dashboard-grid-two"><section className="dashboard-panel"><div className="dashboard-panel-heading"><h3>My question bank</h3><span>{questions.length} reviewed questions</span></div><div className="dashboard-list">{questions.slice(0, 8).map((question) => <div className="dashboard-list-item" key={question._id}><span><strong>{question.subject} · {question.chapter || "General"}</strong><small>{question.question}</small></span><strong>{question.marks} mark</strong></div>)}</div>{!questions.length && <div className="dashboard-empty">Use Smart scanner or Add question to begin.</div>}</section><section className="dashboard-panel"><div className="dashboard-panel-heading"><h3>Smart scanner workflow</h3><span>Review required</span></div><p style={{ color: "#718797", lineHeight: 1.7, fontSize: 13 }}>Upload a clear question-paper photo with the Smart scanner, or paste MCQs. Every question stays editable before it enters your question bank. The scanner never publishes questions directly.</p></section></div><div className="dashboard-table-wrap" style={{ marginTop: 22 }}><table className="dashboard-table"><thead><tr><th>Test</th><th>Batch</th><th>Subject</th><th>Date</th><th>Questions / marks</th><th>Status</th></tr></thead><tbody>{tests.map((test) => <tr key={test._id}><td><strong>{test.name}</strong><small>{test.chapter || "General syllabus"}</small></td><td>{test.batch?.name}</td><td>{test.subject}</td><td>{date(test.examDate)}</td><td>{test.questions?.length || 0} / {test.totalMarks}</td><td><span className={`dashboard-status ${test.status}`}>{test.status.replaceAll("_", " ")}</span></td></tr>)}</tbody></table>{!tests.length && <div className="dashboard-empty">No tests created yet.</div>}</div></section>}

    {activeTab === "salary" && <div className="dashboard-metrics">{metrics.map((metric) => <article className="dashboard-metric-card" key={metric.label}><div><span>{metric.label}</span>{metric.icon}</div><strong>{metric.value}</strong><span>{metric.detail}</span></article>)}</div>}
    {activeTab === "history" && <section><div className="dashboard-section-heading"><div><h2>Salary history</h2><p>Monthly salary, deductions, net amount and payment status.</p></div></div><div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Month</th><th>Gross</th><th>Deductions</th><th>Net salary</th><th>Payment method</th><th>Paid date</th><th>Status</th></tr></thead><tbody>{records.map((record) => <tr key={record._id}><td><strong>{record.month}</strong></td><td>{currency(record.grossAmount)}</td><td>{currency(record.deductions)}</td><td><strong>{currency(record.netAmount)}</strong></td><td>{record.paymentMethod.replaceAll("_", " ")}</td><td>{date(record.paidAt)}</td><td><span className={`dashboard-status ${record.status}`}>{record.status}</span></td></tr>)}</tbody></table>{!records.length && <div className="dashboard-empty">No salary records available.</div>}</div></section>}

    {testModal && <div className="dashboard-modal-layer"><div className="dashboard-modal dashboard-modal-wide" role="dialog" aria-modal="true"><div className="dashboard-modal-heading"><div><p>Teacher test creation</p><h2>Create subject test</h2></div><button type="button" onClick={() => setTestModal(false)}>×</button></div><form className="dashboard-form" onSubmit={(event) => saveTest(event, false)}><label>Test name<input required value={testForm.name} onChange={(event) => setTestForm((current) => ({ ...current, name: event.target.value }))} /></label><label>Batch<select required value={testForm.batchId} onChange={(event) => { const batch = batches.find((item) => item._id === event.target.value); setTestForm((current) => ({ ...current, batchId: event.target.value, subject: batch?.mySubjects?.[0] || "", questionIds: [] })); }}>{batches.map((batch) => <option key={batch._id} value={batch._id}>{batch.name} · {batch.stream} {batch.targetExam}</option>)}</select></label><label>Subject<select required value={testForm.subject} onChange={(event) => setTestForm((current) => ({ ...current, subject: event.target.value, questionIds: [] }))}>{(testBatch?.mySubjects || []).map((subject) => <option key={subject}>{subject}</option>)}</select></label><label>Chapter / syllabus<input value={testForm.chapter} onChange={(event) => setTestForm((current) => ({ ...current, chapter: event.target.value }))} /></label><label>Exam date & time<input type="datetime-local" required value={testForm.examDate} onChange={(event) => setTestForm((current) => ({ ...current, examDate: event.target.value }))} /></label><label>Duration (minutes)<input type="number" min="1" required value={testForm.durationMinutes} onChange={(event) => setTestForm((current) => ({ ...current, durationMinutes: event.target.value }))} /></label><label>Negative marking<input type="number" min="0" step="0.25" value={testForm.negativeMarking} onChange={(event) => setTestForm((current) => ({ ...current, negativeMarking: event.target.value }))} /></label><label className="full-width">Instructions<textarea value={testForm.instructions} onChange={(event) => setTestForm((current) => ({ ...current, instructions: event.target.value }))} /></label><div className="dashboard-panel full-width"><div className="dashboard-panel-heading"><h3>Reviewed {testForm.subject} questions</h3><span>{testForm.questionIds.length} selected · {selectedMarks} marks</span></div><div className="dashboard-list">{availableQuestions.map((question) => <label className="dashboard-list-item" key={question._id}><span><input type="checkbox" checked={testForm.questionIds.includes(question._id)} onChange={() => setTestForm((current) => ({ ...current, questionIds: current.questionIds.includes(question._id) ? current.questionIds.filter((id) => id !== question._id) : [...current.questionIds, question._id] }))} /> <strong>{question.chapter || "General"}</strong><small>{question.question}</small></span><strong>{question.marks} mark</strong></label>)}</div>{!availableQuestions.length && <div className="dashboard-empty">No reviewed questions for {testForm.subject}. Close this window and scan or add questions first.</div>}</div><div className="dashboard-form-actions"><button type="button" className="dashboard-secondary-button" onClick={() => setTestModal(false)}>Cancel</button><button type="submit" className="dashboard-secondary-button" disabled={saving}>Save draft</button><button type="button" className="dashboard-primary-button" disabled={saving || !testForm.questionIds.length} onClick={(event) => saveTest(event, true)}>{saving ? "Saving..." : "Publish to batch"}</button></div></form></div></div>}

    {scanModal && <div className="dashboard-modal-layer"><div className="dashboard-modal dashboard-modal-wide" role="dialog" aria-modal="true"><div className="dashboard-modal-heading"><div><p>SPVN-style question digitisation</p><h2>Smart question scanner</h2></div><button type="button" onClick={() => setScanModal(false)}>×</button></div><form className="dashboard-form" onSubmit={createScanDraft}><label>Subject<select required value={scanForm.subject} onChange={(event) => setScanForm((current) => ({ ...current, subject: event.target.value }))}><option value="">Choose subject</option>{user?.subjects?.map((subject) => <option key={subject}>{subject}</option>)}</select></label><label>Chapter<input value={scanForm.chapter} onChange={(event) => setScanForm((current) => ({ ...current, chapter: event.target.value }))} /></label><label>Source name<input required placeholder="e.g. NEET Biology Set 1" value={scanForm.sourceName} onChange={(event) => setScanForm((current) => ({ ...current, sourceName: event.target.value }))} /></label><label>Question-paper image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={selectScanImage} /><small>{scanForm.imageData ? "Image ready for AI scan" : "PNG, JPG or WEBP · max 3.6 MB · requires scanner API key"}</small></label><label className="full-width">Or paste questions<textarea value={scanForm.text} onChange={(event) => setScanForm((current) => ({ ...current, text: event.target.value, imageData: "" }))} placeholder={'1. Which...\nA) ...\nB) ...\nC) ...\nD) ...\nAnswer: B'} /></label><p className="full-width" style={{ color: "#718797", fontSize: 13, lineHeight: 1.6 }}>The scanner creates a private review draft only. Correct answer, options and marks can all be corrected before saving.</p><div className="dashboard-form-actions"><button type="button" className="dashboard-secondary-button" onClick={() => setScanModal(false)}>Cancel</button><button type="submit" className="dashboard-primary-button" disabled={saving || (!scanForm.imageData && !scanForm.text.trim())}>{saving ? "Scanning..." : "Scan for review"}</button></div></form></div></div>}

    {reviewDraft && <div className="dashboard-modal-layer"><div className="dashboard-modal dashboard-modal-wide" role="dialog" aria-modal="true"><div className="dashboard-modal-heading"><div><p>{reviewDraft.sourceName}</p><h2>Review scanned questions</h2></div><button type="button" onClick={() => setReviewDraft(null)}>×</button></div>{reviewDraft.warnings?.map((warning) => <div className="dashboard-notice error" key={warning}>{warning}</div>)}<div className="dashboard-list">{reviewDraft.questions.map((question, index) => <div className="dashboard-panel" key={question._id || index}><div className="dashboard-panel-heading"><h3>Question {index + 1}</h3><label><input type="checkbox" checked={question.selected !== false} onChange={(event) => updateReviewQuestion(index, "selected", event.target.checked)} /> Save this question</label></div><div className="dashboard-form"><label className="full-width">Question<textarea value={question.question} onChange={(event) => updateReviewQuestion(index, "question", event.target.value)} /></label>{question.options.map((option, optionIndex) => <label key={option.key}>Option {option.key}<input value={option.text} onChange={(event) => updateReviewQuestion(index, "", event.target.value, optionIndex)} /></label>)}<label>Correct answer<select value={question.correctAnswer} onChange={(event) => updateReviewQuestion(index, "correctAnswer", event.target.value)}><option value="UNKNOWN">Choose</option>{["A", "B", "C", "D"].map((key) => <option key={key}>{key}</option>)}</select></label><label>Subject<input value={question.subject} onChange={(event) => updateReviewQuestion(index, "subject", event.target.value)} /></label><label>Chapter<input value={question.chapter || ""} onChange={(event) => updateReviewQuestion(index, "chapter", event.target.value)} /></label><label>Marks<input type="number" min="0.25" step="0.25" value={question.marks} onChange={(event) => updateReviewQuestion(index, "marks", event.target.value)} /></label></div></div>)}</div><div className="dashboard-form-actions"><button type="button" className="dashboard-secondary-button" onClick={() => setReviewDraft(null)}>Discard draft</button><button type="button" className="dashboard-primary-button" disabled={saving} onClick={commitReview}>{saving ? "Saving..." : "Save selected to question bank"}</button></div></div></div>}

    {manualModal && <div className="dashboard-modal-layer"><div className="dashboard-modal dashboard-modal-wide" role="dialog" aria-modal="true"><div className="dashboard-modal-heading"><div><p>Question bank</p><h2>Add MCQ manually</h2></div><button type="button" onClick={() => setManualModal(false)}>×</button></div><form className="dashboard-form" onSubmit={saveManualQuestion}><label className="full-width">Question<textarea required value={manualQuestion.question} onChange={(event) => setManualQuestion((current) => ({ ...current, question: event.target.value }))} /></label>{manualQuestion.options.map((option, index) => <label key={option.key}>Option {option.key}<input required value={option.text} onChange={(event) => setManualQuestion((current) => ({ ...current, options: current.options.map((item, itemIndex) => itemIndex === index ? { ...item, text: event.target.value } : item) }))} /></label>)}<label>Correct answer<select value={manualQuestion.correctAnswer} onChange={(event) => setManualQuestion((current) => ({ ...current, correctAnswer: event.target.value }))}>{["A", "B", "C", "D"].map((key) => <option key={key}>{key}</option>)}</select></label><label>Subject<select required value={manualQuestion.subject} onChange={(event) => setManualQuestion((current) => ({ ...current, subject: event.target.value }))}><option value="">Choose subject</option>{user?.subjects?.map((subject) => <option key={subject}>{subject}</option>)}</select></label><label>Chapter<input value={manualQuestion.chapter} onChange={(event) => setManualQuestion((current) => ({ ...current, chapter: event.target.value }))} /></label><label>Marks<input type="number" min="0.25" step="0.25" value={manualQuestion.marks} onChange={(event) => setManualQuestion((current) => ({ ...current, marks: event.target.value }))} /></label><div className="dashboard-form-actions"><button type="button" className="dashboard-secondary-button" onClick={() => setManualModal(false)}>Cancel</button><button type="submit" className="dashboard-primary-button" disabled={saving}>{saving ? "Saving..." : "Save question"}</button></div></form></div></div>}
  </DashboardLayout>;
}

export default TeacherDashboard;
