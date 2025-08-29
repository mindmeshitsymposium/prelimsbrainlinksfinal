import React, { useEffect } from "react";
import Quiz from "../components/Quiz";
import "./QuizPage.css"; // ✅ Import external CSS

export default function QuizPage() {
  let user = null;

  try {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      user = JSON.parse(storedUser);
    }
  } catch (err) {
    console.error("Error parsing user from localStorage:", err);
  }

  useEffect(() => {
    if (user) {
      // ✅ Block back button
      window.history.pushState(null, "", window.location.href);
      const blockBack = () => {
        window.history.go(1);
      };
      window.onpopstate = blockBack;

      // ✅ Warn on refresh/close tab
      window.onbeforeunload = () =>
        "Are you sure you want to leave? Your quiz progress will be lost!";

      // ✅ Cleanup when quiz is finished or user leaves
      return () => {
        window.onbeforeunload = null;
        window.onpopstate = null;
      };
    }
  }, [user]);

  if (!user) {
    return (
      <div className="quizpage-container">
        <div className="quizpage-card">
          <h2 className="quizpage-title">No User Found</h2>
          <p className="quizpage-text">
            Please <a href="/" className="quizpage-link">login</a> to access the quiz.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="quizpage-container">
      <Quiz user={user} />
    </div>
  );
}
