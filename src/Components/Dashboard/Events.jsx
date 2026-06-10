import React, { useState } from 'react';
import { MdSearch, MdLocationOn, MdCalendarToday } from 'react-icons/md';
import './Events.css'; // Path adjusted for src/Components/Dashboard/ structure

export default function Events() {
  const [query, setQuery] = useState('');

  const eventsData = [
    { id: 1, title: 'Tech Summit 2026', type: 'Technology', date: '10 Oct 2026', location: 'Silicon Valley Center', desc: 'Global technology keynote and professional networking event.', gradient: 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)' },
    { id: 2, title: 'AI Innovation Summit', type: 'Artificial Intelligence', date: '15 Nov 2026', location: 'San Francisco', desc: 'Deep-dive neural mechanics and agents ecosystem analysis.', gradient: 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)' },
    { id: 3, title: 'Startup Expo', type: 'Business', date: '20 Dec 2026', location: 'New York', desc: 'Venture scaling pipelines and enterprise strategy pitches.', gradient: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)' },
    { id: 4, title: 'Cloud Conference', type: 'Technology', date: '5 Jan 2027', location: 'Seattle', desc: 'Hyperscale cluster configuration and microservices orchestration.', gradient: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)' },
  ];

  const filteredEvents = eventsData.filter(evt => 
    evt.title.toLowerCase().includes(query.toLowerCase()) || 
    evt.type.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="events-container">
      <div className="events-search-section">
        <h2>Search for an event</h2>
        <div className="events-input-frame">
          <MdSearch className="input-search-icon" size={20} />
          <input 
            type="text" 
            placeholder="Search events..." 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="events-grid">
        {filteredEvents.map((event) => (
          <div key={event.id} className="event-premium-card">
            <div className="event-banner-plate" style={{ background: event.gradient }}>
              <span className="event-badge-label">{event.type}</span>
            </div>
            <div className="event-body-plate">
              <h3 className="event-card-title">{event.title}</h3>
              <p className="event-card-description">{event.desc}</p>
              
              <div className="event-card-meta-list">
                <div className="meta-item">
                  <MdCalendarToday size={16} />
                  <span>{event.date}</span>
                </div>
                <div className="meta-item">
                  <MdLocationOn size={16} />
                  <span>{event.location}</span>
                </div>
              </div>

              <button className="event-register-full-btn">Register for Event</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}