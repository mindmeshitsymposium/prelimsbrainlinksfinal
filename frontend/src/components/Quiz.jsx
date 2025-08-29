import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Quiz.css";

export default function Quiz({ user }) {
  // ==============================
  // State
  // ==============================
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("quizAnswers")) || {};
    } catch {
      return {};
    }
  });
  const [timeLeft, setTimeLeft] = useState(() => {
    try {
      return parseInt(localStorage.getItem("quizTime"), 10) || 20 * 60;
    } catch {
      return 20 * 60;
    }
  });

  const [submitted, setSubmitted] = useState(false);
  const [disqualified, setDisqualified] = useState(false);
  const [adminStop, setAdminStop] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [alreadyAttempted, setAlreadyAttempted] = useState(false);

  const teamId = user?.teamId || null;

  // ==============================
  // Effects
  // ==============================

  // Lock quiz session when mounted
  useEffect(() => {
    if (!teamId) return;

    axios
      .post(`http://localhost:5000/api/brainlinks/quiz/lock/${teamId}`)
      .then(() => {
        console.log("✅ Quiz session locked");
      })
      .catch((err) => {
        if (err.response?.status === 403) {
          setSubmitted(true);
          setAlreadyAttempted(true);
          alert("⚠ Another member of your team is already taking the quiz.");
        }
      });

    return () => {
      // Unlock if user leaves without submitting
      axios
        .post(`http://localhost:5000/api/brainlinks/quiz/unlock/${teamId}`)
        .catch(() => {});
    };
  }, [teamId]);

  // Check if already attempted
  useEffect(() => {
    if (!teamId) return;
    axios
      .get(`http://localhost:5000/api/brainlinks/quizrecords/exists/${teamId}`)
      .then((res) => {
        if (res.data?.exists) {
          setAlreadyAttempted(true);
          setSubmitted(true);
          localStorage.removeItem("quizAnswers");
          localStorage.removeItem("quizTime");
        }
      })
      .catch(() => setAlreadyAttempted(false));
  }, [teamId]);

  // Fetch questions
  useEffect(() => {
    if (alreadyAttempted) return;
    axios
      .get("http://localhost:5000/api/brainlinks/questions")
      .then((res) => {
        const data = res.data || [];
        setQuestions(
          data.map((q, idx) => ({
            ...q,
            _id: q._id || `temp-${idx}`, // ensure ID exists
          }))
        );
      })
      .catch((err) => console.error("❌ Error fetching questions:", err));
  }, [alreadyAttempted]);

  // Poll for admin stop
  useEffect(() => {
    if (alreadyAttempted) return;
    const interval = setInterval(() => {
      axios
        .get("http://localhost:5000/api/brainlinks/quizstatus")
        .then((res) => {
          if (res.data?.isActive === false) {
            setAdminStop(true);
            handleSubmit(true);
          }
        })
        .catch((err) => console.error("❌ Error fetching quiz status:", err));
    }, 5000);

    return () => clearInterval(interval);
  }, [alreadyAttempted]);

  // Timer countdown
  useEffect(() => {
    if (submitted || alreadyAttempted) return;
    if (timeLeft <= 0) {
      handleSubmit(true);
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft((prev) => {
        const newTime = prev - 1;
        localStorage.setItem("quizTime", newTime);
        return newTime;
      });
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, submitted, alreadyAttempted]);

  // Disqualify on tab switch
  useEffect(() => {
    if (alreadyAttempted) return;

    const handleVisibilityChange = () => {
      if (document.hidden && !submitted) {
        setDisqualified(true);
        handleSubmit(true);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [submitted, alreadyAttempted]);

  // Prevent page unload
  useEffect(() => {
    if (alreadyAttempted) return;

    const handleBeforeUnload = (e) => {
      if (!submitted) {
        e.preventDefault();
        e.returnValue =
          "Are you sure you want to leave? Your quiz will be lost.";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () =>
      window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [submitted, alreadyAttempted]);

  // ==============================
  // Handlers
  // ==============================

  const handleAnswer = (qid, optionText) => {
    if (submitted) return;
    const updated = { ...answers, [qid]: optionText };
    setAnswers(updated);
    localStorage.setItem("quizAnswers", JSON.stringify(updated));
  };

  const handleSubmit = async (forceSubmit = false) => {
    if (submitted || loadingSubmit || alreadyAttempted) return;
    if (!teamId) {
      alert("⚠ Cannot submit quiz: Team ID not found.");
      return;
    }

    if (!forceSubmit && timeLeft > 0) {
      const confirmSubmit = window.confirm("Are you sure you want to submit?");
      if (!confirmSubmit) return;
    }

    setLoadingSubmit(true);
    setSubmitted(true);

    const payload = {
      teamId,
      answers: Object.entries(answers).map(([qId, selectedAnswer]) => ({
        questionId: qId,
        selectedAnswer,
      })),
    };

    try {
      await axios.post(
        "http://localhost:5000/api/brainlinks/submit",
        payload
      );
      if (typeof window !== "undefined") window.scrollTo(0, 0);
    } catch (err) {
      console.error("❌ Error submitting quiz:", err);
      alert("❌ Error submitting quiz. Please try again.");
    } finally {
      localStorage.removeItem("quizAnswers");
      localStorage.removeItem("quizTime");
      setLoadingSubmit(false);
    }
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // ==============================
  // UI Rendering
  // ==============================

  if (alreadyAttempted) {
    return (
      <div className="quiz-submitted">
        <h2>⚠ Quiz Already Attempted</h2>
        <p>You cannot attempt the quiz again.</p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="quiz-submitted">
        <h2>✅ Quiz Submitted</h2>
        {disqualified ? (
          <p className="quiz-error">❌ Disqualified for tab switching.</p>
        ) : adminStop ? (
          <p className="quiz-warning">⏹ Quiz stopped by Admin.</p>
        ) : timeLeft <= 0 ? (
          <p className="quiz-warning">⏰ Time over! Auto-submitted.</p>
        ) : (
          <p className="quiz-success">✔ Please wait for results.</p>
        )}
      </div>
    );
  }

  if (questions.length === 0) {
    return <p className="quiz-loading">⏳ Loading Questions...</p>;
  }

  const q = questions[currentQ];
  const progress = ((currentQ + 1) / questions.length) * 100;

  return (
    <div className="quiz-container">
      {/* Header */}
      <div className="quiz-header">
        <p className="quiz-timer">⏱ Time Left: {formatTime(timeLeft)}</p>
        <p className="quiz-progress-text">
          Progress: {currentQ + 1} / {questions.length}
        </p>
      </div>

      {/* Progress Bar */}
      <div className="quiz-progress-bar">
        <div
          className="quiz-progress-fill"
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      {/* Question */}
      <h3 className="quiz-question">{q?.question || "⚠ No question text"}</h3>

      {/* Options */}
      <div className="quiz-options">
        {q?.answers?.length ? (
          q.answers.map((opt, i) => (
            <label key={i} className="quiz-option">
              <input
                type="radio"
                name={`q-${q._id}`}
                value={opt.text}
                checked={answers[q._id] === opt.text}
                onChange={() => handleAnswer(q._id, opt.text)}
                disabled={submitted}
              />
              {opt.text}
            </label>
          ))
        ) : (
          <p className="quiz-no-options">⚠ No options available.</p>
        )}
      </div>

      {/* Navigation */}
      <div className="quiz-nav">
        <button
          onClick={() => {
            setCurrentQ((prev) => Math.max(prev - 1, 0));
            if (typeof window !== "undefined") window.scrollTo(0, 0);
          }}
          disabled={currentQ === 0}
          className="quiz-btn prev"
        >
          ⬅ Previous
        </button>

        {currentQ < questions.length - 1 ? (
          <button
            onClick={() => {
              setCurrentQ((prev) => prev + 1);
              if (typeof window !== "undefined") window.scrollTo(0, 0);
            }}
            className="quiz-btn next"
          >
            Next ➡
          </button>
        ) : (
          <button
            onClick={() => handleSubmit(false)}
            className="quiz-btn submit"
            disabled={loadingSubmit}
          >
            {loadingSubmit ? "Submitting..." : "✅ Submit"}
          </button>
        )}
      </div>
    </div>
  );
}
