import React from 'react';
import { MdAccountBalance, MdRefresh, MdArrowForward } from 'react-icons/md';
import './Hierarchy.css';

export default function Hierarchy() {
  const departments = [
    { id: 1, name: 'Technical', count: '24 Courses' },
    { id: 2, name: 'Non-Technical', count: '12 Courses' },
    { id: 3, name: 'Data Science', count: '18 Courses' },
    { id: 4, name: 'Web Development', count: '32 Courses' },
    { id: 5, name: 'Full Stack', count: '15 Courses' },
    { id: 6, name: 'Testing', count: '9 Courses' },
    { id: 7, name: 'UI/UX Design', count: '14 Courses' },
    { id: 8, name: 'Business', count: '11 Courses' },
  ];

  return (
    <div className="hierarchy-container">
      <div className="hierarchy-header">
        <div>
          <h1 className="hierarchy-title">All Departments</h1>
          <p className="hierarchy-subtitle">{departments.length} departments found</p>
        </div>
        <button className="hierarchy-refresh-btn">
          <MdRefresh size={18} /> Refresh
        </button>
      </div>

      <div className="hierarchy-grid">
        {departments.map((dept) => (
          <div key={dept.id} className="dept-card">
            <div className="accent-line"></div>
            <div className="dept-card-body">
              <div className="dept-icon-frame">
                <MdAccountBalance size={24} />
              </div>
              <h3 className="dept-name">{dept.name}</h3>
              <p className="dept-count">{dept.count}</p>
              <div className="dept-footer">
                <span className="explore-link">Explore <MdArrowForward size={14} /></span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}