import React, { useState } from "react";
import axios from "axios";
import "./AddParticipant.css";

const AddParticipant = () => {
  const [formData, setFormData] = useState({
    teamName: "",
    college: "",
    department: "",
    name1: "",
    mobile1: "",
    name2: "",
    mobile2: "",
  });

  const [message, setMessage] = useState("");

  // Handle input change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // ✅ Reshape payload to match backend schema
      const payload = {
        teamName: formData.teamName,
        college: formData.college,
        department: formData.department,
        member1: {
          name: formData.name1,
          mobile: formData.mobile1,
        },
        member2: {
          name: formData.name2,
          mobile: formData.mobile2,
        },
      };

      const res = await axios.post(
        "http://localhost:5000/api/brainlinks/team/register",
        payload
      );

      setMessage(res.data.message || "✅ Team added successfully!");
      setFormData({
        teamName: "",
        college: "",
        department: "",
        name1: "",
        mobile1: "",
        name2: "",
        mobile2: "",
      });
    } catch (error) {
      console.error("❌ Error adding participant:", error);
      setMessage(
        error.response?.data?.message || "⚠️ Error adding team!"
      );
    }
  };

  return (
    <div className="add-participant-container">
      <div className="add-participant-box">
        <h2>Add Brainlinks Team</h2>
        <form onSubmit={handleSubmit} className="participant-form">
          <input
            type="text"
            name="teamName"
            placeholder="Team Name"
            value={formData.teamName}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="college"
            placeholder="College"
            value={formData.college}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="department"
            placeholder="Department"
            value={formData.department}
            onChange={handleChange}
          />

          <h3>Participant 1</h3>
          <input
            type="text"
            name="name1"
            placeholder="Name"
            value={formData.name1}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="mobile1"
            placeholder="Mobile"
            value={formData.mobile1}
            onChange={handleChange}
            required
          />

          <h3>Participant 2</h3>
          <input
            type="text"
            name="name2"
            placeholder="Name"
            value={formData.name2}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="mobile2"
            placeholder="Mobile"
            value={formData.mobile2}
            onChange={handleChange}
            required
          />

          <button type="submit">Add Team</button>
        </form>
        {message && <p className="message">{message}</p>}
      </div>
    </div>
  );
};

export default AddParticipant;
