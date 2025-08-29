import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Leaderboard.css";

export default function Leaderboard() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch leaderboard
  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        "http://localhost:5000/api/brainlinks/quizrecords/top10"
      );
      setRecords(res.data);
      setLoading(false);
    } catch (err) {
      console.error("❌ Error fetching leaderboard:", err);
      alert("Error fetching leaderboard");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  return (
    <div className="leaderboard-page">
      <h2>🧠 Brainlinks Leaderboard 🏆</h2>

      {loading ? (
        <p className="loading-text">Loading leaderboard...</p>
      ) : (
        <table className="leaderboard-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Team Name</th>
              <th>College</th>
              <th>Member 1</th>
              <th>Member 2</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {records.length === 0 ? (
              <tr>
                <td colSpan="6">No records found</td>
              </tr>
            ) : (
              records.map((r) => (
                <tr key={r.rank}>
                  <td>{r.rank}</td>
                  <td>{r.teamName}</td>
                  <td>{r.college}</td>
                  <td>
                    {r.member1?.name || "-"} <br />
                    <small>{r.member1?.mobile || "-"}</small>
                  </td>
                  <td>
                    {r.member2?.name || "-"} <br />
                    <small>{r.member2?.mobile || "-"}</small>
                  </td>
                  <td>{r.score}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
