import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Login.css"; // ✅ External CSS

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ name: "", mobile: "" });
  const [loading, setLoading] = useState(false);
  const [quizActive, setQuizActive] = useState(null);
  const navigate = useNavigate();

  // ✅ Axios instance
  const api = axios.create({
    baseURL: "http://localhost:5000/api/brainlinks",
  });

  // ✅ Fetch quiz status
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await api.get("/quizstatus");
        setQuizActive(res.data?.isActive || false);
      } catch (err) {
        console.error("❌ Error fetching quiz status:", err);
        setQuizActive(false);
      }
    };
    fetchStatus();
  }, []);

  // ✅ Handle form change (trim input)
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value.trim() });
  };

  // ✅ Handle login
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!quizActive) {
      alert("⚠️ Quiz has not started yet. Please wait for admin to start.");
      return;
    }

    // simple validation for mobile number
    if (!/^\d{10}$/.test(form.mobile)) {
      alert("⚠️ Please enter a valid 10-digit mobile number.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/login", form);

      const team = res.data?.team;
      if (!team) throw new Error("Invalid response from server");

      // ✅ Verify user credentials (case-insensitive name)
      const validLogin =
        (team.member1?.name?.toLowerCase() === form.name.toLowerCase() &&
          team.member1?.mobile === form.mobile) ||
        (team.member2?.name?.toLowerCase() === form.name.toLowerCase() &&
          team.member2?.mobile === form.mobile);

      if (!validLogin) {
        throw new Error("Invalid login credentials");
      }

      // ✅ Build user object
      const userData = {
        teamId: team._id,
        teamName: team.teamName,
        college: team.college,
        department: team.department,
        members: [team.member1, team.member2],
      };

      // Save user session
      localStorage.setItem("user", JSON.stringify(userData));
      if (onLogin) onLogin(userData);

      // Prevent accidental refresh/back navigation
      window.history.pushState(null, "", window.location.href);
      window.onpopstate = () => window.history.go(1);
      window.onbeforeunload = (e) => {
        e.preventDefault();
        e.returnValue =
          "Are you sure you want to leave? Your quiz progress will be lost!";
      };

      navigate("/quiz");
    } catch (err) {
      console.error("❌ Login error:", err);
      alert(
        err.response?.data?.message ||
          err.message ||
          "Login failed. Please try again!"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="login-title">🥊 Brainlinks Quiz Login</h2>

        {quizActive === null ? (
          <p>⏳ Checking quiz status...</p>
        ) : quizActive ? (
          <p className="quiz-status active">✅ Quiz is Active</p>
        ) : (
          <p className="quiz-status inactive">❌ Quiz not started yet</p>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Name"
            required
            className="login-input"
          />
          <input
            type="tel"
            name="mobile"
            value={form.mobile}
            onChange={handleChange}
            placeholder="Mobile Number"
            pattern="\d{10}"
            maxLength={10}
            required
            className="login-input"
          />

          <button
            type="submit"
            disabled={loading || !quizActive}
            className="login-button"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}
