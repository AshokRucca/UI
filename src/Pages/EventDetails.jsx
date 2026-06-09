import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { eventsData, getEventImage } from './Events';
import { AuthContext } from '../context/AuthContext';
import apiConfig, { getHeaders, registerForEvent } from '../services/api';
import './EventDetails.css';

const EventDetails = () => {
  const { id } = useParams();
  const { user, token } = useContext(AuthContext);
  
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const [formData, setFormData] = useState({
    fullName: '',
    email: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [apiMessage, setApiMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Prefill details if user is logged in
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        fullName: user.name || '',
        email: user.email || ''
      }));
    }
  }, [user]);

  // Fetch Event Data
  useEffect(() => {
    const fetchEventData = async () => {
      setLoading(true);
      setFetchError('');
      try {
        const res = await fetch(apiConfig.getAvailableEvents, { headers: getHeaders(token) });
        const data = await res.json();
        if (res.ok || data.success) {
          const list = data.events || (Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : []));
          const found = list.find(item => (item._id || item.id) === id);
          if (found) {
            setEvent({
              id: found._id || found.id,
              name: found.title || found.name,
              desc: found.description || found.desc || '',
              date: found.date || '',
              time: found.time || '10:00 AM - 1:00 PM',
              venue: found.location || found.venue || 'Online Classroom',
              speaker: found.speaker || 'LMS Guest Speaker',
              image: found.image || getEventImage(found.title || found.name)
            });
          } else {
            // Try static catalog fallback
            const fallback = eventsData.find(item => item.id === id);
            if (fallback) {
              setEvent(fallback);
            } else {
              setFetchError('Event not found in directory.');
            }
          }
        } else {
          // Fallback to static catalog
          const fallback = eventsData.find(item => item.id === id);
          if (fallback) {
            setEvent(fallback);
          } else {
            setFetchError(data.error || 'Failed to load event details.');
          }
        }
      } catch (err) {
        console.error('Failed to load event details:', err);
        // Fallback to static catalog
        const fallback = eventsData.find(item => item.id === id);
        if (fallback) {
          setEvent(fallback);
        } else {
          setFetchError('Failed to communicate with event server.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchEventData();
  }, [id, token]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setApiMessage('');
    setIsSubmitting(true);

    if (formData.fullName && formData.email) {
      try {
        const data = await registerForEvent(formData.fullName, formData.email.toLowerCase().trim(), id);
        setIsSubmitting(false);

        if (data.success || data.registration) {
          setApiMessage(data.message || 'Registration request submitted successfully!');
          setIsSubmitted(true);
        } else {
          setErrorMessage(data.error || data.message || 'Registration failed. Please check the details and try again.');
        }
      } catch (err) {
        console.error('Registration API error:', err);
        setIsSubmitting(false);
        setErrorMessage('Failed to connect to the registration server. Please try again.');
      }
    } else {
      setIsSubmitting(false);
      setErrorMessage('Please fill in your name and email address.');
    }
  };

  if (loading) {
    return (
      <div className="event-details-page section" style={{ textAlign: 'center' }}>
        <div className="container" style={{ padding: '60px 0' }}>
          <div className="adm-spinner" style={{ margin: '0 auto 16px' }} />
          <h3>Loading event outline...</h3>
        </div>
      </div>
    );
  }

  if (fetchError || !event) {
    return (
      <div className="event-details-error section">
        <div className="container error-container">
          <h2>Event Not Found</h2>
          <p>{fetchError || "We couldn't find the event you are looking for. It might have been moved or rescheduled."}</p>
          <Link to="/events" className="btn btn-primary">
            Back to Events
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="event-details-page">
      {/* Event Banner */}
      <div className="event-banner-section">
        <div className="event-banner-overlay"></div>
        <img src={event.image} alt={event.name} className="event-banner-img" />
        <div className="container event-banner-content">
          <div className="event-badge">Upcoming Event</div>
          <h1 className="event-detail-title">{event.name}</h1>
          <p className="event-detail-date-time">
            📅 {event.date} | ⏱️ {event.time}
          </p>
        </div>
      </div>

      {/* Main Content & Registration Form */}
      <div className="event-info-section section">
        <div className="container event-info-container">
          {/* Left Side: Event Details */}
          <div className="event-main-content">
            <div className="info-card">
              <h2 className="info-card-title">Event Overview</h2>
              <p className="event-description-text">{event.desc}</p>
              <p className="event-description-long">
                SkillFlux is proud to present this session series to help students gain direct access to industry insights and hands-on guidance. During this live event, {event.speaker} will outline modern methodologies, direct workflows, and best practices. There will be an open Q&A session at the end for all registered attendees.
              </p>
            </div>
          </div>

          {/* Right Side: Registration Form */}
          <div className="event-sidebar">
            <div className="sidebar-card">
              {isSubmitted ? (
                <div className="registration-success-card">
                  <div className="success-icon">✔️</div>
                  <h3>Registration Submitted</h3>
                  <p style={{ margin: '8px 0', fontSize: '0.95rem', color: '#155724' }}>
                    {apiMessage || `Thank you, ${formData.fullName}! Your registration is being processed.`}
                  </p>
                  <p className="success-subtext">
                    An administrator will verify your registration request shortly. Registered email: <strong>{formData.email}</strong>.
                  </p>
                  <Link to="/events" className="btn btn-outline success-back-btn" style={{ width: '100%', marginTop: '16px' }}>
                    Back to Events
                  </Link>
                </div>
              ) : (
                <div className="registration-form-container">
                  <h3 className="sidebar-title">Register for Event</h3>
                  <form onSubmit={handleSubmit} className="registration-form">
                    <div className="form-group">
                      <label htmlFor="fullName">Full Name</label>
                      <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        placeholder="Your full name"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        required
                        disabled={isSubmitting}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="email">Email Address</label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        placeholder="you@example.com"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        disabled={isSubmitting}
                      />
                    </div>

                    {errorMessage && <p className="registration-error-message" style={{ color: '#e74c3c', marginTop: '0.5rem', fontSize: '0.85rem' }}>{errorMessage}</p>}

                    <button type="submit" className="btn btn-primary submit-registration-btn" disabled={isSubmitting} style={{ width: '100%', marginTop: '16px' }}>
                      {isSubmitting ? 'Registering...' : 'Submit Registration'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;
