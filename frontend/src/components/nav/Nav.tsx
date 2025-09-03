import React from "react";
import "./style.css";

export const Nav = () => {
  return (
    <nav className="nav-frame">
      
      <div className="nav-user-section">
        <div className="nav-avatar">JD</div>
        <div className="nav-username">John Doe</div>
        <div className="nav-dropdown">
          <svg className="nav-vector" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </nav>
  );
};

