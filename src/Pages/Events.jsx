import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import apiConfig, { getHeaders } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import './Events.css';

// Import images from assets folder
import aiWorkshopImg from '../assets/events/ai-workshop.jpg';
import codingContestImg from '../assets/events/coding-contest.jpg';
import careerSeminarImg from '../assets/events/career-seminar.jpg';
import cloudWorkshopImg from '../assets/events/cloud-workshop.jpg';
import bootcampImg from '../assets/events/bootcamp.jpg';
import webinarImg from '../assets/events/webinar.jpg';

// Master data array for all events
export const eventsData = [
  {
    id: '6a210d94cdfbb51b17da074e',
    name: 'Tech Summit 2026',
    date: 'October 10, 2026',
    time: '10:00 AM - 5:00 PM PST',
    venue: 'Silicon Valley Center',
    speaker: 'Dr. Evelyn Harris & Panelists',
    image: aiWorkshopImg,
    desc: 'An intensive interactive summit focusing on Generative AI, prompt engineering, and building your first LLM-based application.'
  },
  {
    id: '6a210d94cdfbb51b17da074f',
    name: 'Coding Contest',
    date: 'July 02, 2026',
    time: '10:00 AM - 4:00 PM IST',
    venue: 'SkillFlux Coding Arena (HackerRank)',
    speaker: 'SkillFlux Tech Committee',
    image: codingContestImg,
    desc: 'Showcase your algorithmic and debugging skills in our annual summer coding sprint. Win certificates and exciting internship opportunities.'
  },
  {
    id: '6a210d94cdfbb51b17da0750',
    name: 'Career Seminar',
    date: 'July 18, 2026',
    time: '11:00 AM - 1:00 PM IST',
    venue: 'Main Seminar Hall / Zoom LiveStream',
    speaker: 'Marcus Sterling (HR Director, TechCorp)',
    image: careerSeminarImg,
    desc: 'Uncover strategies to stand out in tech recruitment. Learn resume optimization, interview prep, and networking essentials for modern students.'
  },
  {
    id: '6a210d94cdfbb51b17da0751',
    name: 'Cloud Workshop',
    date: 'August 05, 2026',
    time: '3:00 PM - 6:00 PM IST',
    venue: 'Virtual Lab 4 (AWS Academy)',
    speaker: 'Vikram Mehta (Solutions Architect)',
    image: cloudWorkshopImg,
    desc: 'Get hands-on experience setting up AWS EC2 instances, configuring secure VPC routers, and deploying highly scalable container systems.'
  },
  {
    id: '6a210d94cdfbb51b17da0752',
    name: 'Full Stack Bootcamp',
    date: 'August 20, 2026',
    time: '9:00 AM - 5:00 PM IST',
    venue: 'Tech Labs & Zoom Stream',
    speaker: 'Clarissa Vance (Senior Web Developer)',
    image: bootcampImg,
    desc: 'A full-day crash course covering database modeling with Mongo, express servers, React state interfaces, and deployment nodes.'
  },
  {
    id: '6a210d94cdfbb51b17da0753',
    name: 'UI/UX Webinar',
    date: 'September 10, 2026',
    time: '5:00 PM - 7:00 PM IST',
    venue: 'Design Hub (Figma Community Link)',
    speaker: 'Lina Choi (Lead Product Designer)',
    image: webinarImg,
    desc: 'Learn the principles of wireframing, creating responsive components, variant states, interactive prototypes, and hands-on layouts in Figma.'
  }
];

// Helper to map title to local image asset
export const getEventImage = (title = '') => {
  const t = title.toLowerCase();
  if (t.includes('workshop') || t.includes('ai') || t.includes('tech summit')) return aiWorkshopImg;
  if (t.includes('coding') || t.includes('contest')) return codingContestImg;
  if (t.includes('career') || t.includes('seminar')) return careerSeminarImg;
  if (t.includes('cloud')) return cloudWorkshopImg;
  if (t.includes('bootcamp') || t.includes('full stack') || t.includes('development')) return bootcampImg;
  if (t.includes('webinar') || t.includes('ui/ux') || t.includes('figma')) return webinarImg;
  return aiWorkshopImg; // Default fallback
};

const Events = () => {
  const { token } = useContext(AuthContext);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorText, setErrorText] = useState('');

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      setErrorText('');
      try {
        const res = await fetch(apiConfig.getAvailableEvents, {
          headers: getHeaders(token),
        });
        const data = await res.json();
        if (res.ok || data.success) {
          setEvents(data.events || data || []);
        } else {
          setErrorText(data.error || 'Failed to fetch available events.');
        }
      } catch (err) {
        console.error('Failed to load events:', err);
        setErrorText('Failed to reach events directory server.');
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, [token]);

  // Decide display list
  const hasEvents = events.length > 0;
  const displayList = hasEvents ? events : eventsData;

  return (
    <div className="events-page section">
      <div className="container">
        <h1 className="section-title">All Events</h1>
        <p className="events-subtitle">
          Join our live learning webinars, tech meetups, and design bootcamps to broaden your practical understanding.
        </p>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 0' }}>
            <div className="adm-spinner" />
            <p style={{ marginTop: '12px', color: 'var(--text-muted)', fontWeight: 'bold' }}>Loading events catalog...</p>
          </div>
        ) : errorText && !hasEvents ? (
          <div style={{ color: '#e74c3c', textAlign: 'center', padding: '40px 0' }}>
            <h3>⚠️ Failed to load dynamic events</h3>
            <p>{errorText}</p>
          </div>
        ) : (
          <div>
            {!hasEvents && (
              <div style={{ padding: '8px 16px', background: '#fef3c7', borderLeft: '4px solid #f59e0b', borderRadius: '4px', marginBottom: '20px', fontSize: '0.85rem', color: '#b45309', fontWeight: 'bold' }}>
                💡 Displaying fallback catalog. Create events in the Admin Console to browse dynamic paths.
              </div>
            )}
            <div className="grid grid-3">
              {displayList.map((event) => {
                const id = event._id || event.id;
                const name = event.name || event.title || 'Tech Event';
                const date = event.date || 'To be scheduled';
                const desc = event.desc || event.description || 'Join us for this special educational session.';
                const image = event.image || getEventImage(name);

                return (
                  <div className="card" key={id}>
                    <img src={image} alt={name} className="card-img" />
                    <div className="card-content">
                      <h3 className="card-title">{name}</h3>
                      <div className="event-date">
                        <span className="date-icon">📅</span> {date}
                      </div>
                      <p className="event-desc-short">{desc.substring(0, 100)}...</p>
                      <Link to={`/events/${id}`} className="btn btn-primary card-btn" style={{ marginTop: 'auto' }}>
                        Register Now
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Events;
