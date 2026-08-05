const clean = (value) => String(value || "").replace(/\r\n/g, "\n").trim();

const letters = ["A", "B", "C", "D"];

export const normalizeScannedQuestion = (input, defaults = {}, { allowUnknown = true } = {}) => {
  const optionsInput = Array.isArray(input?.options)
    ? input.options
    : letters.map((key) => ({ key, text: input?.[`option${key}`] || "" }));
  const options = letters.map((key, index) => ({
    key,
    text: clean(optionsInput.find((option) => String(option?.key || "").toUpperCase() === key)?.text || optionsInput[index]?.text),
  }));
  const correctAnswer = clean(input?.correctAnswer).toUpperCase();
  const normalized = {
    question: clean(input?.question),
    options,
    correctAnswer: letters.includes(correctAnswer) ? correctAnswer : "UNKNOWN",
    subject: clean(input?.subject || defaults.subject),
    chapter: clean(input?.chapter || defaults.chapter),
    topic: clean(input?.topic),
    difficulty: ["easy", "medium", "hard"].includes(String(input?.difficulty || "").toLowerCase())
      ? String(input.difficulty).toLowerCase()
      : "medium",
    marks: Math.max(0.25, Math.min(100, Number(input?.marks) || Number(defaults.marks) || 1)),
    explanation: clean(input?.explanation),
    confidence: Math.max(0, Math.min(1, Number(input?.confidence) || 0)),
    selected: input?.selected !== false,
  };
  const valid = normalized.question && normalized.subject && options.every((option) => option.text)
    && (allowUnknown || letters.includes(normalized.correctAnswer));
  return { ...normalized, valid };
};

export const parseQuestionsFromText = (text, defaults = {}) => {
  const source = clean(text);
  if (!source) return { questions: [], warnings: ["Paste the question text or upload a scan."] };
  const starts = [...source.matchAll(/(?:^|\n)\s*(?:q(?:uestion)?\s*)?(\d+)\s*[.)]\s*/gi)];
  const blocks = starts.length
    ? starts.map((match, index) => source.slice(match.index + match[0].length, starts[index + 1]?.index).trim())
    : [source];
  const questions = blocks.map((block) => {
    const optionMatches = [...block.matchAll(/(?:^|\n)\s*([A-D])\s*[.)\-:]\s*/gi)];
    if (optionMatches.length < 4) return null;
    const question = clean(block.slice(0, optionMatches[0].index));
  const options = letters.map((key) => {
      const match = optionMatches.find((item) => item[1].toUpperCase() === key);
      const next = optionMatches[optionMatches.indexOf(match) + 1];
      const rawText = match ? block.slice(match.index + match[0].length, next?.index) : "";
      return { key, text: clean(rawText.replace(/\n\s*(?:answer|ans|correct\s*(?:answer|option)?)[\s\S]*$/i, "")) };
    });
    const answerMatch = block.match(/(?:answer|ans|correct\s*(?:answer|option)?)\s*[:-]?\s*\(?([A-D])\)?/i);
    return normalizeScannedQuestion({ question, options, correctAnswer: answerMatch?.[1] || "UNKNOWN" }, defaults);
  }).filter(Boolean);
  return {
    questions,
    warnings: questions.some((question) => question.correctAnswer === "UNKNOWN")
      ? ["Some answers were not detected. Set the correct option during review."]
      : [],
  };
};

const responseJson = (content) => {
  const json = String(content || "").replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  return JSON.parse(json);
};

export const scanQuestionImage = async ({ imageData, defaults = {} }) => {
  if (!process.env.OPENAI_API_KEY) {
    const error = new Error("Smart scan needs OPENAI_API_KEY. You can still use Paste questions for manual review.");
    error.statusCode = 503;
    throw error;
  }
  if (!/^data:image\/(?:png|jpe?g|webp);base64,/i.test(String(imageData || ""))) {
    const error = new Error("Upload a PNG, JPG or WEBP question-paper image.");
    error.statusCode = 400;
    throw error;
  }
  const prompt = `Read this exam question paper exactly. Extract only complete multiple-choice questions that have options A, B, C and D. Return valid JSON only with shape {"questions":[{"question":"","options":[{"key":"A","text":""},{"key":"B","text":""},{"key":"C","text":""},{"key":"D","text":""}],"correctAnswer":"A|B|C|D|UNKNOWN","subject":"","chapter":"","topic":"","difficulty":"easy|medium|hard","marks":1,"explanation":"","confidence":0.0}]}. Never invent an answer; use UNKNOWN when no answer key or marked answer is visible. Preserve mathematical signs and option order. Defaults: subject=${defaults.subject || ""}; chapter=${defaults.chapter || ""}.`;
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.SMART_SCAN_MODEL || "gpt-4.1-mini",
      response_format: { type: "json_object" },
      temperature: 0,
      messages: [{ role: "user", content: [{ type: "text", text: prompt }, { type: "image_url", image_url: { url: imageData, detail: "high" } }] }],
    }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body?.error?.message || "The smart scanner could not read this image.");
    error.statusCode = response.status >= 400 && response.status < 500 ? 400 : 502;
    throw error;
  }
  const data = responseJson(body?.choices?.[0]?.message?.content);
  const questions = Array.isArray(data?.questions)
    ? data.questions.map((question) => normalizeScannedQuestion(question, defaults)).filter((question) => question.question)
    : [];
  return { questions, warnings: questions.some((question) => question.correctAnswer === "UNKNOWN") ? ["Review every answer marked UNKNOWN before saving."] : [] };
};
