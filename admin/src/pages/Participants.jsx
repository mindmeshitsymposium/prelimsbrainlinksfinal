import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Participants.css";

export default function Participants() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [collegeFilter, setCollegeFilter] = useState("All");
  const [deptFilter, setDeptFilter] = useState("All");

  // Fetch teams
  const fetchTeams = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/brainlinks/teams");
      setTeams(res.data);
    } catch (err) {
      console.error("❌ Error fetching teams:", err);
      alert("Error fetching participants");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  // Flatten participants with team reference
  const participants = teams.flatMap((t) => [
    { ...t, participantNo: 1, name: t.member1?.name, email: t.member1?.email, mobile: t.member1?.mobile },
    { ...t, participantNo: 2, name: t.member2?.name, email: t.member2?.email, mobile: t.member2?.mobile },
  ]);

  // Filters
  const filtered = participants.filter((p) => {
    const matchesSearch =
      p.teamName?.toLowerCase().includes(search.toLowerCase()) ||
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.email?.toLowerCase().includes(search.toLowerCase()) ||
      p.mobile?.toString().includes(search);

    const matchesCollege = collegeFilter === "All" || p.college === collegeFilter;
    const matchesDept = deptFilter === "All" || (p.department || "-") === deptFilter;

    return matchesSearch && matchesCollege && matchesDept;
  });

  // Group by team
  const grouped = filtered.reduce((acc, p) => {
    if (!acc[p._id]) acc[p._id] = [];
    acc[p._id].push(p);
    return acc;
  }, {});

  return (
    <div className="participants-page">
      <h2>🧠 Brainlinks Participants</h2>

      {/* Filters */}
      <div className="filter-bar">
        <input
          type="text"
          placeholder="Search by team, name, email, or mobile..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-box"
        />

        <select value={collegeFilter} onChange={(e) => setCollegeFilter(e.target.value)} className="filter-select">
          {["All", ...new Set(participants.map((p) => p.college))].map((c, i) => (
            <option key={i} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="filter-select">
          {["All", ...new Set(participants.map((p) => p.department || "-"))].map((d, i) => (
            <option key={i} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <p className="loading-text">Loading participants...</p>
      ) : (
        <table className="participants-table">
          <thead>
            <tr>
              <th>Team Name</th>
              <th>College</th>
              <th>Department</th>
              <th>Participant</th>
              <th>Mobile</th>
            </tr>
          </thead>
          <tbody>
            {Object.values(grouped).length === 0 ? (
              <tr>
                <td colSpan="6">No participants found</td>
              </tr>
            ) : (
              Object.values(grouped).map((team) =>
                team.map((p, i) => (
                  <tr key={p._id + "-" + i}>
                    {i === 0 && (
                      <>
                        <td rowSpan={team.length}>{p.teamName}</td>
                        <td rowSpan={team.length}>{p.college}</td>
                        <td rowSpan={team.length}>{p.department || "-"}</td>
                      </>
                    )}
                    <td>{p.name || "-"}</td>
                    <td>{p.mobile || "-"}</td>
                  </tr>
                ))
              )
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
