import React, { useState } from 'react';
import { MdSearch, MdBookmarkBorder, MdAccessTime } from 'react-icons/md';
import './Content.css';

export default function Content() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const categories = ['All', 'Development', 'Design', 'Data Science'];

  const courses = [
    { id: 1, title: 'Advanced React Architecture', category: 'Development', lessons: '42 lessons', time: '24h total', progress: 75, thumb: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' },
    { id: 2, title: 'Enterprise UI/UX Design Systems', category: 'Design', lessons: '28 lessons', time: '16h total', progress: 40, thumb: 'linear-gradient(135deg, #ec4899, #be185d)' },
    { id: 3, title: 'Predictive Data Analytics Engine', category: 'Data Science', lessons: '35 lessons', time: '20h total', progress: 90, thumb: 'linear-gradient(135deg, #10b981, #047857)' },
    { id: 4, title: 'Full-Stack Web Performance Tuning', category: 'Development', lessons: '50 lessons', time: '30h total', progress: 10, thumb: 'linear-gradient(135deg, #f59e0b, #b45309)' },
  ];

  const filteredCourses = courses.filter(course => {
    const matchSearch = course.title.toLowerCase().includes(search.toLowerCase());
    const matchCat = filter === 'All' || course.category === filter;
    return matchSearch && matchCat;
  });

  return (
    <div className="content-container">
      <div className="content-hero">
        <h1 className="content-title">Course Catalog</h1>
        <div className="search-box">
          <MdSearch className="search-icon" size={22} />
          <input 
            type="text" 
            placeholder="Search premium assets, courses..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="filter-row">
        {categories.map((cat) => (
          <button 
            key={cat} 
            className={`filter-tab ${filter === cat ? 'active' : ''}`}
            onClick={() => setFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="course-grid">
        {filteredCourses.map((course) => (
          <div key={course.id} className="course-card">
            <div className="course-banner" style={{ background: course.thumb }}>
              <span className="course-tag">{course.category}</span>
            </div>
            <div className="course-body">
              <h3 className="course-item-title">{course.title}</h3>
              <div className="course-meta">
                <span><MdBookmarkBorder /> {course.lessons}</span>
                <span><MdAccessTime /> {course.time}</span>
              </div>
              <div className="progress-container">
                <div className="progress-bar-label">
                  <span>Progress</span>
                  <span>{course.progress}%</span>
                </div>
                <div className="progress-bar-track">
                  <div className="progress-bar-fill" style={{ width: `${course.progress}%` }}></div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}