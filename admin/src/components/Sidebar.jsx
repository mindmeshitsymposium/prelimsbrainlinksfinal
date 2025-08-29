import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./Sidebar.css";

const Sidebar = () => {
  const [openDropdown, setOpenDropdown] = useState(null);
  const location = useLocation();

  const toggleDropdown = (menu) => {
    setOpenDropdown(openDropdown === menu ? null : menu);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="sidebar">
      <h2 className="sidebar-title"><u>BRAIN LINKS</u></h2>

      <nav className="sidebar-nav">
        <Link
          to="/"
          className={`sidebar-link ${isActive("/") ? "active" : ""}`}
        >
          Dashboard
        </Link>

        <Link
          to="/add-participants"
          className={`sidebar-link ${
            isActive("/add-participants") ? "active" : ""
          }`}
        >
          Add Participants
        </Link>

        <Link
          to="/participants"
          className={`sidebar-link ${isActive("/participants") ? "active" : ""}`}
        >
          Participants
        </Link>

        {/* Prelims Dropdown */}
        <div className="sidebar-dropdown">
          <button
            onClick={() => toggleDropdown("prelims")}
            className="sidebar-dropdown-btn"
          >
            Prelims
            <span
              className={`arrow ${
                openDropdown === "prelims" ? "up" : "down"
              }`}
            ></span>
          </button>
          {openDropdown === "prelims" && (
            <div className="sidebar-dropdown-content">
              <Link
                to="/prelims/questions"
                className={`sidebar-dropdown-link ${
                  isActive("/prelims/questions") ? "active" : ""
                }`}
              >
                Questions
              </Link>
              <Link
                to="prelims/quizstatus"
                className={`sidebar-dropdown-link ${
                  isActive("prelims/quizstatus") ? "active" : ""
                }`}
              >
                Status
              </Link>
              <Link
                to="/prelims/leaderboard"
                className={`sidebar-dropdown-link ${
                  isActive("/prelims/leaderboard") ? "active" : ""
                }`}
              >
                Leaderboard
              </Link>
            </div>
          )}
        </div>
      </nav>
    </div>
  );
};

export default Sidebar;
