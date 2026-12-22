import { useMemo, useState } from "react";
import {
  Code2, CheckCircle2, Circle, Brain, MessageCircle, Clock3,
  Target, ChevronDown, ChevronUp, Flame, Plus, RotateCcw,
  Sparkles, Search, BookOpen, NotebookPen, Trophy, X
} from "lucide-react";
import "./PrepTools.css";

const CODING_QUESTIONS = [
  { id: 1, title: "Two Sum", difficulty: "Easy", topic: "Arrays", description: "Given an array and a target, return the indices of two numbers that add up to the target.", link: "https://leetcode.com/problems/two-sum/", approach: "Use a hash map to store previously seen numbers and their indices. For each number, check whether target - number already exists." },
  { id: 2, title: "Reverse a String", difficulty: "Easy", topic: "Strings", description: "Reverse a string without using a built-in reverse function.", link: "https://www.geeksforgeeks.org/problems/reverse-a-string/1", approach: "Use two pointers from opposite ends and swap characters until the pointers meet." },
  { id: 3, title: "Valid Parentheses", difficulty: "Easy", topic: "Stack", description: "Determine whether brackets in a string are correctly matched and nested.", link: "https://leetcode.com/problems/valid-parentheses/", approach: "Use a stack. Push opening brackets and match each closing bracket with the top of the stack." },
  { id: 4, title: "Maximum Subarray", difficulty: "Medium", topic: "Arrays", description: "Find the contiguous subarray with the largest possible sum.", link: "https://leetcode.com/problems/maximum-subarray/", approach: "Apply Kadane's algorithm. Track the current running sum and the maximum sum found so far." },
  { id: 5, title: "Longest Substring Without Repeating Characters", difficulty: "Medium", topic: "Strings", description: "Find the length of the longest substring containing no repeated characters.", link: "https://leetcode.com/problems/longest-substring-without-repeating-characters/", approach: "Use a sliding window and a map to track the last position of each character." },
  { id: 6, title: "Binary Tree Level Order Traversal", difficulty: "Medium", topic: "Trees", description: "Return the values of a binary tree level by level.", link: "https://leetcode.com/problems/binary-tree-level-order-traversal/", approach: "Use breadth-first search with a queue. Process one level at a time." },
  { id: 7, title: "Merge K Sorted Lists", difficulty: "Hard", topic: "Linked Lists", description: "Merge k sorted linked lists into one sorted linked list.", link: "https://leetcode.com/problems/merge-k-sorted-lists/", approach: "Use a min-heap to repeatedly extract the smallest available node." },
  { id: 8, title: "Trapping Rain Water", difficulty: "Hard", topic: "Arrays", description: "Calculate how much rainwater can be trapped between elevation bars.", link: "https://leetcode.com/problems/trapping-rain-water/", approach: "Use two pointers and track the maximum height seen from each side." },
];

const INTERVIEW_QUESTIONS = {
  Technical: [
    { question: "What are the four pillars of Object-Oriented Programming?", answer: "The four pillars are Encapsulation, Abstraction, Inheritance, and Polymorphism. Encapsulation bundles data and methods, abstraction hides implementation details, inheritance enables code reuse, and polymorphism allows one interface to have multiple implementations." },
    { question: "What is the difference between a process and a thread?", answer: "A process is an independent program in execution with its own memory space. A thread is a smaller execution unit within a process; threads share the process memory and resources." },
    { question: "What is a primary key in DBMS?", answer: "A primary key uniquely identifies each row in a table. It must contain unique, non-null values." },
    { question: "What is the difference between let, const, and var in JavaScript?", answer: "var is function-scoped and can be redeclared. let is block-scoped and can be reassigned. const is block-scoped and cannot be reassigned after initialization." },
  ],
  HR: [
    { question: "Tell me about yourself.", answer: "Structure your response in three parts: your current education and area of interest, relevant technical skills and projects, and what you hope to contribute or learn in this opportunity. Keep it concise and role-focused." },
    { question: "What is your greatest strength?", answer: "Choose a genuine strength relevant to the role, such as learning quickly or problem-solving. Support it with a short example from a project, coursework, or team activity." },
    { question: "Describe a challenge you faced in a project.", answer: "Use the STAR approach: Situation, Task, Action, and Result. Explain the challenge, your specific contribution, how you handled it, and what you learned." },
    { question: "Why should we hire you?", answer: "Connect your relevant skills, willingness to learn, and evidence from your projects to the role. Avoid generic claims; give one or two specific examples." },
  ],
  Aptitude: [
    { question: "A product costs ₹800 and is sold at a 15% profit. What is its selling price?", answer: "Profit = 15% of ₹800 = ₹120. Selling price = ₹800 + ₹120 = ₹920." },
    { question: "A train travels 180 km in 3 hours. What is its average speed?", answer: "Average speed = Distance ÷ Time = 180 ÷ 3 = 60 km/h." },
    { question: "The average of five numbers is 24. What is their total?", answer: "Total = Average × Number of values = 24 × 5 = 120." },
    { question: "If 6 workers complete a task in 10 days, how many days will 12 workers take at the same rate?", answer: "Total work = 6 × 10 = 60 worker-days. Time for 12 workers = 60 ÷ 12 = 5 days." },
  ],
};

const readJSON = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const todayKey = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getStreak = (dates) => {
  const activity = new Set(dates);
  let streak = 0;
  const date = new Date();

  if (!activity.has(todayKey())) {
    date.setDate(date.getDate() - 1);
  }

  while (activity.has(todayKeyFromDate(date))) {
    streak += 1;
    date.setDate(date.getDate() - 1);
  }

  return streak;
};

const todayKeyFromDate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export default function PrepTools() {
  const [difficulty, setDifficulty] = useState("All");
  const [search, setSearch] = useState("");
  const [solved, setSolved] = useState(() => readJSON("ccPrepSolvedQuestions", []));
  const [notes, setNotes] = useState(() => readJSON("ccPrepQuestionNotes", {}));
  const [expanded, setExpanded] = useState(null);
  const [activity, setActivity] = useState(() => readJSON("ccPrepCodingActivity", []));
  const [category, setCategory] = useState("Technical");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answerVisible, setAnswerVisible] = useState(false);

  const today = todayKey();
  const [dailyGoal, setDailyGoal] = useState(() => {
    const saved = readJSON("ccPrepDailyGoal", null);
    return saved?.date === today ? saved : { date: today, target: 60, minutes: 0 };
  });

  const visibleQuestions = useMemo(() => CODING_QUESTIONS.filter((q) => {
    const matchesDifficulty = difficulty === "All" || q.difficulty === difficulty;
    const term = search.trim().toLowerCase();
    const matchesSearch = !term || q.title.toLowerCase().includes(term) || q.topic.toLowerCase().includes(term) || q.description.toLowerCase().includes(term);
    return matchesDifficulty && matchesSearch;
  }), [difficulty, search]);

  const questions = INTERVIEW_QUESTIONS[category];
  const currentQuestion = questions[questionIndex % questions.length];
  const goalProgress = Math.min(100, Math.round((dailyGoal.minutes / Math.max(1, dailyGoal.target)) * 100));
  const streak = getStreak(activity);

  const toggleSolved = (id) => {
    const isCurrentlySolved = solved.includes(id);
    const next = isCurrentlySolved ? solved.filter((item) => item !== id) : [...solved, id];
    setSolved(next);
    localStorage.setItem("ccPrepSolvedQuestions", JSON.stringify(next));

    if (!isCurrentlySolved) {
      const nextActivity = [...new Set([...activity, today])];
      setActivity(nextActivity);
      localStorage.setItem("ccPrepCodingActivity", JSON.stringify(nextActivity));
    }
  };

  const saveNote = (id, value) => {
    const next = { ...notes, [id]: value };
    setNotes(next);
    localStorage.setItem("ccPrepQuestionNotes", JSON.stringify(next));
  };

  const updateGoal = (updates) => {
    const next = { ...dailyGoal, ...updates, date: today };
    setDailyGoal(next);
    localStorage.setItem("ccPrepDailyGoal", JSON.stringify(next));
  };

  const changeCategory = (nextCategory) => {
    setCategory(nextCategory);
    setQuestionIndex(0);
    setAnswerVisible(false);
  };

  const nextQuestion = () => {
    setQuestionIndex((index) => (index + 1) % questions.length);
    setAnswerVisible(false);
  };

  return (
    <div className="prep-tools">
      <section className="prep-panel prep-tools-panel">
        <div className="prep-section-heading">
          <div>
            <span className="prep-section-kicker">PRACTICE MAKES PROGRESS</span>
            <h2><Code2 size={21} /> Coding Practice</h2>
            <p>Build your problem-solving skills with a focused DSA question list.</p>
          </div>
          <div className="prep-tools-counter">{solved.length}/{CODING_QUESTIONS.length} solved</div>
        </div>

        <div className="prep-analytics-grid">
          <div className="prep-analytics-card">
            <span className="prep-analytics-icon"><Trophy size={18} /></span>
            <div><strong>{solved.length}/{CODING_QUESTIONS.length}</strong><span>Problems solved</span></div>
          </div>
          <div className="prep-analytics-card">
            <span className="prep-analytics-icon streak"><Flame size={18} /></span>
            <div><strong>{streak} days</strong><span>Current coding streak</span></div>
          </div>
          {["Easy", "Medium", "Hard"].map((level) => {
            const total = CODING_QUESTIONS.filter((q) => q.difficulty === level).length;
            const count = CODING_QUESTIONS.filter((q) => q.difficulty === level && solved.includes(q.id)).length;
            return (
              <div className="prep-analytics-card" key={level}>
                <span className={`prep-analytics-dot ${level.toLowerCase()}`} />
                <div><strong>{count}/{total}</strong><span>{level} completed</span></div>
              </div>
            );
          })}
        </div>

        <div className="prep-difficulty-analytics">
          {["Easy", "Medium", "Hard"].map((level) => {
            const total = CODING_QUESTIONS.filter((q) => q.difficulty === level).length;
            const count = CODING_QUESTIONS.filter((q) => q.difficulty === level && solved.includes(q.id)).length;
            return (
              <div className="prep-difficulty-row" key={level}>
                <span>{level}</span>
                <div className="prep-difficulty-track"><span className={level.toLowerCase()} style={{ width: `${(count / total) * 100}%` }} /></div>
                <strong>{Math.round((count / total) * 100)}%</strong>
              </div>
            );
          })}
        </div>

        <div className="prep-coding-toolbar">
          <div className="prep-coding-search">
            <Search size={17} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search questions or topics..." />
            {search && <button onClick={() => setSearch("")} aria-label="Clear search"><X size={15} /></button>}
          </div>
          <div className="prep-tools-tabs">
            {["All", "Easy", "Medium", "Hard"].map((level) => (
              <button key={level} className={difficulty === level ? "active" : ""} onClick={() => setDifficulty(level)}>{level}</button>
            ))}
          </div>
        </div>

        <div className="prep-coding-list">
          {visibleQuestions.length === 0 && (
            <div className="prep-empty-search"><Search size={22} /><strong>No questions found</strong><span>Try another title or topic.</span></div>
          )}
          {visibleQuestions.map((q) => {
            const isSolved = solved.includes(q.id);
            const isExpanded = expanded === q.id;
            return (
              <article className={`prep-coding-item ${isSolved ? "is-solved" : ""} ${isExpanded ? "is-expanded" : ""}`} key={q.id}>
                <button className="prep-solved-toggle" onClick={() => toggleSolved(q.id)} aria-label={isSolved ? "Mark as not solved" : "Mark as solved"}>
                  {isSolved ? <CheckCircle2 size={21} /> : <Circle size={21} />}
                </button>
                <div className="prep-coding-content">
                  <div className="prep-coding-title-row">
                    <h3>{q.title}</h3>
                    <span className={`prep-difficulty ${q.difficulty.toLowerCase()}`}>{q.difficulty}</span>
                  </div>
                  <p>{q.description}</p>
                  <span className="prep-topic">{q.topic}</span>
                  {isExpanded && (
                    <div className="prep-question-details">
                      <div className="prep-approach-box">
                        <strong><BookOpen size={15} /> Suggested approach</strong>
                        <p>{q.approach}</p>
                      </div>
                      <label htmlFor={`prep-note-${q.id}`}><NotebookPen size={15} /> Your personal notes</label>
                      <textarea
                        id={`prep-note-${q.id}`}
                        value={notes[q.id] || ""}
                        onChange={(e) => saveNote(q.id, e.target.value)}
                        placeholder="Write your approach, code observations, mistakes or revision points..."
                        rows={3}
                      />
                      <span className="prep-note-saved">Notes are saved automatically on this browser.</span>
                    </div>
                  )}
                </div>
                <div className="prep-coding-actions">
                  <button className="prep-details-button" onClick={() => setExpanded(isExpanded ? null : q.id)}>
                    {isExpanded ? "Close details" : "Details"} {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                  <a href={q.link} target="_blank" rel="noreferrer" className="prep-practice-link">Solve <Code2 size={14} /></a>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="prep-tools-two-col">
        <div className="prep-panel prep-daily-panel">
          <div className="prep-section-heading">
            <div>
              <span className="prep-section-kicker">ONE DAY AT A TIME</span>
              <h2><Target size={21} /> Daily Learning Goal</h2>
              <p>Make a little progress every day.</p>
            </div>
            <Flame size={22} />
          </div>
          <div className="prep-daily-progress">
            <div className="prep-daily-progress-top">
              <span>Today's progress</span>
              <strong>{goalProgress}%</strong>
            </div>
            <div className="prep-progress-bar"><span style={{ width: `${goalProgress}%` }} /></div>
            <div className="prep-daily-minutes"><strong>{dailyGoal.minutes}</strong> of {dailyGoal.target} minutes completed</div>
          </div>
          <label className="prep-goal-label" htmlFor="prep-daily-target">Daily study target</label>
          <select id="prep-daily-target" value={dailyGoal.target} onChange={(e) => updateGoal({ target: Number(e.target.value) })}>
            <option value={30}>30 minutes</option>
            <option value={60}>1 hour</option>
            <option value={90}>1.5 hours</option>
            <option value={120}>2 hours</option>
            <option value={180}>3 hours</option>
          </select>
          <div className="prep-goal-actions">
            <button onClick={() => updateGoal({ minutes: Math.min(1440, dailyGoal.minutes + 15) })}><Plus size={16} /> Add 15 min</button>
            <button className="prep-goal-reset" onClick={() => updateGoal({ minutes: 0 })}><RotateCcw size={15} /> Reset</button>
          </div>
          <div className="prep-goal-message">
            <Clock3 size={17} />
            {goalProgress >= 100 ? "Daily goal achieved. Great consistency!" : `${Math.max(0, dailyGoal.target - dailyGoal.minutes)} minutes to reach today's goal.`}
          </div>
        </div>
      </section>
    </div>
  );
}

