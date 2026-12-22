import { useEffect, useMemo, useState } from "react";
import "./MockInterview.css";
import {
  Brain, Clock3, Play, CheckCircle2, ChevronLeft, ChevronRight,
  Trophy, RotateCcw, History, Send, Sparkles, Target
} from "lucide-react";

const QUESTIONS = {
  Technical: [
    { question: "What are the four pillars of Object-Oriented Programming?", answer: "Encapsulation, Abstraction, Inheritance and Polymorphism. Explain each with a simple example." },
    { question: "What is the difference between a process and a thread?", answer: "A process has its own memory space. Threads are smaller execution units that share the memory and resources of a process." },
    { question: "What is a primary key in DBMS?", answer: "A primary key uniquely identifies every row in a table. It cannot contain duplicate or null values." },
    { question: "Explain the difference between let, const and var.", answer: "var is function-scoped, while let and const are block-scoped. let can be reassigned; const cannot be reassigned." }
  ],
  HR: [
    { question: "Tell me about yourself.", answer: "Introduce your education, technical interests, relevant skills and projects. Connect these to the opportunity." },
    { question: "What is your greatest strength?", answer: "Choose a genuine strength and support it with a specific example from a project or team activity." },
    { question: "Describe a challenge you faced in a project.", answer: "Use STAR: Situation, Task, Action and Result. Explain your contribution and what you learned." },
    { question: "Why should we hire you?", answer: "Connect your skills, willingness to learn and project experience to the requirements of the role." }
  ],
  Aptitude: [
    { question: "A product costs ₹800 and is sold at a 15% profit. What is its selling price?", answer: "15% of 800 = 120. Selling price = ₹920." },
    { question: "A train travels 180 km in 3 hours. What is its average speed?", answer: "180 divided by 3 = 60 km/h." },
    { question: "The average of five numbers is 24. What is their total?", answer: "24 multiplied by 5 = 120." },
    { question: "Six workers complete a task in 10 days. How many days will 12 workers take?", answer: "Total work = 60 worker-days. 60 divided by 12 = 5 days." }
  ]
};

const STORAGE_KEY = "ccMockInterviewHistory";

const readHistory = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
};

export default function MockInterview() {
  const [category, setCategory] = useState("Technical");
  const [duration, setDuration] = useState(10);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [seconds, setSeconds] = useState(0);
  const [history, setHistory] = useState(readHistory);
  const [showHistory, setShowHistory] = useState(false);

  const questions = QUESTIONS[category];
  const current = questions[index];
  const totalSeconds = duration * 60;
  const remaining = Math.max(0, totalSeconds - seconds);
  const progress = Math.round((Object.values(answers).filter(a => a.trim()).length / questions.length) * 100);
  const formattedTime = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;

  useEffect(() => {
    if (!started || finished) return;
    if (remaining <= 0) {
      finishInterview();
      return;
    }
    const timer = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(timer);
  }, [started, finished, remaining]);

  const resetInterview = () => {
    setStarted(false);
    setFinished(false);
    setIndex(0);
    setAnswers({});
    setSeconds(0);
  };

  const finishInterview = () => {
    if (finished) return;

    const answered = Object.values(answers).filter(a => a.trim()).length;
    const result = {
      id: Date.now(),
      category,
      date: new Date().toLocaleString(),
      answered,
      total: questions.length,
      duration: Math.ceil(seconds / 60),
      percentage: Math.round((answered / questions.length) * 100)
    };

    const updated = [result, ...readHistory()].slice(0, 20);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setHistory(updated);
    setFinished(true);
    setStarted(false);
  };

  const startInterview = () => {
    resetInterview();
    setStarted(true);
  };

  const selectCategory = (item) => {
    if (started) return;
    setCategory(item);
    setIndex(0);
    setAnswers({});
    setFinished(false);
  };

  const report = useMemo(() => {
    const answered = Object.values(answers).filter(a => a.trim()).length;
    return {
      answered,
      skipped: questions.length - answered,
      percentage: Math.round((answered / questions.length) * 100)
    };
  }, [answers, questions]);

  return (
    <section className="prep-panel mock-interview-pro">
      <div className="prep-section-heading">
        <div>
          <span className="prep-section-kicker">YOUR PERSONAL INTERVIEW SIMULATOR</span>
          <h2><Brain size={21} /> Interactive Mock Interview</h2>
          <p>Practice answering real interview questions under timed conditions.</p>
        </div>
        <span className="mock-pro-icon"><Sparkles size={22} /></span>
      </div>

      {!started && !finished && (
        <div className="mock-setup">
          <div className="mock-setup-heading">
            <Target size={20} />
            <strong>Configure your interview</strong>
          </div>

          <div className="mock-category-grid">
            {Object.keys(QUESTIONS).map(item => (
              <button
                key={item}
                className={`mock-category-option ${category === item ? "active" : ""}`}
                onClick={() => selectCategory(item)}
              >
                <span>{item === "Technical" ? "💻" : item === "HR" ? "🤝" : "🧠"}</span>
                <strong>{item}</strong>
                <small>4 questions</small>
              </button>
            ))}
          </div>

          <label className="mock-duration-label" htmlFor="mock-duration">Interview duration</label>
          <select id="mock-duration" value={duration} onChange={e => setDuration(Number(e.target.value))}>
            <option value={5}>5 minutes — Quick practice</option>
            <option value={10}>10 minutes — Standard</option>
            <option value={15}>15 minutes — Extended</option>
            <option value={20}>20 minutes — Challenge</option>
          </select>

          <div className="mock-instructions">
            <Clock3 size={19} />
            <span>Your timer starts when you begin. Answer each question in your own words. You can move between questions before submitting.</span>
          </div>

          <button className="mock-start-button" onClick={startInterview}>
            <Play size={17} fill="currentColor" /> Start interview
          </button>
        </div>
      )}

      {started && (
        <div className="mock-live">
          <div className="mock-live-top">
            <span className="mock-live-badge"><span /> LIVE INTERVIEW</span>
            <span className={`mock-timer ${remaining < 60 ? "warning" : ""}`}>
              <Clock3 size={17} /> {formattedTime}
            </span>
          </div>

          <div className="mock-progress-info">
            <span>Question {index + 1} of {questions.length}</span>
            <strong>{progress}% answered</strong>
          </div>
          <div className="mock-progress-track">
            <span style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
          </div>

          <div className="mock-question-card">
            <span>QUESTION {String(index + 1).padStart(2, "0")}</span>
            <h3>{current.question}</h3>
            <label htmlFor="mock-answer">Your answer</label>
            <textarea
              id="mock-answer"
              value={answers[index] || ""}
              onChange={e => setAnswers(prev => ({ ...prev, [index]: e.target.value }))}
              placeholder="Type your answer here. Explain your thinking clearly..."
              rows={6}
            />
            <small>{(answers[index] || "").trim().length} characters written</small>
          </div>

          <div className="mock-navigation">
            <button disabled={index === 0} onClick={() => setIndex(i => i - 1)}>
              <ChevronLeft size={17} /> Previous
            </button>
            {index < questions.length - 1 ? (
              <button className="mock-next-button" onClick={() => setIndex(i => i + 1)}>
                Next question <ChevronRight size={17} />
              </button>
            ) : (
              <button className="mock-submit-button" onClick={finishInterview}>
                Submit interview <Send size={16} />
              </button>
            )}
          </div>

          <button className="mock-end-button" onClick={finishInterview}>
            Finish interview now
          </button>
        </div>
      )}

      {finished && (
        <div className="mock-report">
          <div className="mock-report-icon"><Trophy size={30} /></div>
          <span className="prep-section-kicker">INTERVIEW COMPLETED</span>
          <h3>Your practice report</h3>
          <p>Here is a summary of your {category.toLowerCase()} interview.</p>

          <div className="mock-report-score">
            <strong>{report.percentage}%</strong>
            <span>Questions answered</span>
          </div>

          <div className="mock-report-stats">
            <div><strong>{report.answered}</strong><span>Answered</span></div>
            <div><strong>{report.skipped}</strong><span>Skipped</span></div>
            <div><strong>{Math.ceil(seconds / 60)} min</strong><span>Time used</span></div>
          </div>

          <div className="mock-feedback">
            <CheckCircle2 size={19} />
            <div>
              <strong>{report.percentage >= 75 ? "Great effort!" : report.percentage >= 40 ? "Good start!" : "Keep practising!"}</strong>
              <p>{report.answered} of {questions.length} questions received an answer. Review the suggested approaches below to improve.</p>
            </div>
          </div>

          <div className="mock-review-list">
            {questions.map((q, i) => (
              <article key={i}>
                <strong>{i + 1}. {q.question}</strong>
                <p><b>Your answer:</b> {answers[i]?.trim() || "Not answered"}</p>
                <p><b>Suggested answer:</b> {q.answer}</p>
              </article>
            ))}
          </div>

          <button className="mock-start-button" onClick={resetInterview}>
            <RotateCcw size={17} /> Start another interview
          </button>
        </div>
      )}

      <div className="mock-history-toggle">
        <button onClick={() => setShowHistory(v => !v)}>
          <History size={17} /> {showHistory ? "Hide" : "View"} interview history ({history.length})
        </button>
      </div>

      {showHistory && (
        <div className="mock-history-list">
          {history.length === 0 ? (
            <p>No completed interviews yet. Start your first practice session!</p>
          ) : history.map(item => (
            <article key={item.id}>
              <div>
                <strong>{item.category} Interview</strong>
                <span>{item.date}</span>
              </div>
              <strong>{item.answered}/{item.total} answered · {item.percentage}%</strong>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

