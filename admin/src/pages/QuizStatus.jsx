import React, { useEffect, useState } from "react";
import axios from "axios";
import "./QuizStatus.css"; // Import CSS

export default function QuizStatus() {
  const [status, setStatus] = useState(false); // false = stopped, true = started

  // Fetch current status
  const fetchStatus = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/brainlinks/quizstatus");
      setStatus(res.data.isActive); // ✅ backend returns object directly
    } catch (err) {
      console.error("❌ Error fetching quiz status:", err);
      alert("Error fetching quiz status");
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  // Toggle status
  const toggleStatus = async () => {
    try {
      const res = await axios.post("http://localhost:5000/api/brainlinks/quizstatus", {
        isActive: !status,
        updatedBy: "Admin",
      });

      setStatus(res.data.isActive); // ✅ backend returns object directly
    } catch (err) {
      console.error("❌ Error updating quiz status:", err.response?.data || err.message);
      alert("Error updating quiz status");
    }
  };

  return (
    <div className="quiz-status">
      <h2>🧠 Brainlinks Quiz Status</h2>
      <p>
        Current Status:{" "}
        <strong className={status ? "active" : "inactive"}>
          {status ? "Started ✅" : "Stopped ❌"}
        </strong>
      </p>
      <button onClick={toggleStatus} className={status ? "stop" : "start"}>
        {status ? "Stop Quiz" : "Start Quiz"}
      </button>
    </div>
  );
}
