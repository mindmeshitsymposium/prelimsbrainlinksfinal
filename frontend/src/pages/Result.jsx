// src/components/Result.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Result.css"; // ✅ External CSS

export default function Result({ user }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?._id) return;

    const fetchResult = () => {
      axios
        .get(`http://localhost:5000/api/designpulse/results/${user._id}`) // ✅ updated endpoint
        .then((res) => {
          if (res.data && res.data.score !== undefined) {
            setResult(res.data);
            setLoading(false);
          }
        })
        .catch((err) => {
          console.error("❌ Error fetching results:", err);
        });
    };

    // ✅ Initial fetch immediately
    fetchResult();

    // ✅ Poll results every 5s
    const interval = setInterval(fetchResult, 5000);

    return () => clearInterval(interval);
  }, [user]);

  if (loading) {
    return (
      <div className="result-container">
        <h2 className="result-title">⏳ Waiting for Results...</h2>
        <p className="result-text">
          Please wait while your answers are being evaluated.
        </p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="result-container">
        <h2 className="result-title">⚠ No Results Found</h2>
        <p className="result-text">
          Please complete the quiz to view your results.
        </p>
      </div>
    );
  }

  const formatTime = (secs) => {
    if (!secs && secs !== 0) return "N/A";
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  return (
    <div className="result-container">
      <div className="result-card">
        <h2 className="result-title">📊 DesignPulse Quiz Results</h2>
        <p className="result-user">👤 {user?.name || "Unknown User"}</p>

        {result.disqualified ? (
          <p className="result-error">
            ❌ You were disqualified for switching tabs/windows.
          </p>
        ) : result.adminStop ? (
          <p className="result-warning">⏹ Quiz stopped by Admin.</p>
        ) : (
          <>
            <p className="result-score">
              ✅ Score: <span>{result.score}</span> / {result.total || "-"}
            </p>
            <p className="result-time">
              ⏱ Time Left: {formatTime(result.remainingTime)}
            </p>
          </>
        )}

        <div className="result-answers">
          <h3>📝 Your Answers</h3>
          {result.answers && Object.keys(result.answers).length > 0 ? (
            <ul>
              {Object.entries(result.answers).map(([qid, ans], i) => (
                <li key={qid}>
                  <strong>Q{i + 1}:</strong>{" "}
                  {ans ? ans : "❌ Not Answered"}
                </li>
              ))}
            </ul>
          ) : (
            <p className="result-text">No answers recorded.</p>
          )}
        </div>
      </div>
    </div>
  );
}
