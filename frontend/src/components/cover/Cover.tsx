import React from "react";
import "./style.css";

interface CoverProps {
  onCreateDepartmentClick?: () => void;
}

export const Cover: React.FC<CoverProps> = ({ onCreateDepartmentClick }) => {
  return (
    <div className="cover-frame">
      <p className="cover-welcome-text">
        We're ready. What's on the agenda today?
      </p>

      <div className="cover-search-section">
        <div className="cover-search-wrapper">
          <div className="cover-search">
            <svg className="cover-search-icon" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input 
              type="text" 
              className="cover-search-input" 
              placeholder="Search departments, tasks, or people..."
            />
          </div>
        </div>

      </div>

      <button className="cover-create-button" onClick={onCreateDepartmentClick}>Create New Department</button>
    </div>
  );
};
