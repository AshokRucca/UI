import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

// Import local images properly
import heroImg from '../assets/hero.jpg';

// Courses
import reactImg from '../assets/courses/react.jpg';
import pythonImg from '../assets/courses/python.jpg';
import dsImg from '../assets/courses/datascience.jpg';
import mlImg from '../assets/courses/ml.jpg';



// Events
import aiWorkshopImg from '../assets/events/ai-workshop.jpg';
import codingContestImg from '../assets/events/coding-contest.jpg';
import careerSeminarImg from '../assets/events/career-seminar.jpg';

const Home = () => {
  const testimonials = [
    {
      id: 1,
      name: 'Sophia Miller',
      role: 'Python Student',
      quote: 'The projects and certifications helped me gain confidence and practical experience.'
    },
    {
      id: 2,
      name: 'Evelyn Harris',
      role: 'React Student',
      quote: 'Building real-world applications gave me a huge portfolio boost when applying for junior developer roles.'
    },
    {
      id: 3,
      name: 'Marcus Sterling',
      role: 'AWS Cloud Student',
      quote: 'Highly structured labs and professional certifications that are easily recognized by employers.'
    }
  ];

  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [testimonials.length]);

  // Course preview mock data (4 items)
  const previewCourses = [
    {
      id: 1, // Web Development maps to React JS/HTML & CSS course
      title: 'Web Development',
      desc: 'Build modern responsive websites using HTML, CSS, JavaScript, and React.',
      image: reactImg,
    },
    {
      id: 2, // Python Programming maps to Python course
      title: 'Python Programming',
      desc: 'Master python coding from fundamentals to advanced scripting and object oriented principles.',
      image: pythonImg,
    },
    {
      id: 3, // Data Science maps to Data Science course
      title: 'Data Science',
      desc: 'Analyze, clean, and visualize complex data structures using Pandas, NumPy, and Matplotlib.',
      image: dsImg,
    },
    {
      id: 4, // Artificial Intelligence maps to Machine Learning course
      title: 'Artificial Intelligence',
      desc: 'Understand deep neural networks, machine learning models, and cognitive computing concepts.',
      image: mlImg,
    },
  ];



  // Event preview mock data (3 items)
  const previewEvents = [
    {
      id: '6a210d94cdfbb51b17da074e',
      name: 'Tech Summit 2026',
      date: 'October 10, 2026',
      image: aiWorkshopImg,
    },
    {
      id: '6a210d94cdfbb51b17da074f',
      name: 'Coding Contest',
      date: 'July 02, 2026',
      image: codingContestImg,
    },
    {
      id: '6a210d94cdfbb51b17da0750',
      name: 'Career Seminar',
      date: 'July 18, 2026',
      image: careerSeminarImg,
    },
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-container">
          <div className="hero-content">
            <h1 className="hero-heading">Learn New Skills Online</h1>
            <p className="hero-description">
              Unlock your true learning potential with SkillFlux. Join our global classroom, study at your own pace, and acquire industry-ready skills under expert guidance.
            </p>
            <Link to="/courses" className="btn btn-primary hero-btn">
              Explore Courses
            </Link>
          </div>
          <div className="hero-image-wrapper">
            <img 
              src={heroImg} 
              alt="SkillFlux Online Academy" 
              className="hero-image"
            />
          </div>
        </div>
      </section>

      {/* Why Choose Vigasi Section */}
      <section className="why-choose-section section gray-section">
        <div className="container">
          <h2 className="section-title">Why Choose Vigasi?</h2>
          <div className="why-choose-grid">
            <div className="why-choose-card">
              <div className="why-choose-icon-wrapper">
                <svg className="why-choose-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 7l-7 5 7 5V7z" />
                  <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                </svg>
              </div>
              <h3 className="why-choose-card-title">AI Proctored Exams</h3>
              <p className="why-choose-card-desc">Secure AI monitored online examinations with advanced anti-cheating system.</p>
            </div>

            <div className="why-choose-card">
              <div className="why-choose-icon-wrapper">
                <svg className="why-choose-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="16 18 22 12 16 6" />
                  <polyline points="8 6 2 12 8 18" />
                </svg>
              </div>
              <h3 className="why-choose-card-title">Industry Projects</h3>
              <p className="why-choose-card-desc">Build real-world projects and gain practical hands-on experience.</p>
            </div>

            <div className="why-choose-card">
              <div className="why-choose-icon-wrapper">
                <svg className="why-choose-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
                  <path d="m9 12 2 2 4-4"/>
                </svg>
              </div>
              <h3 className="why-choose-card-title">Verified Certifications</h3>
              <p className="why-choose-card-desc">Receive professional certificates after successful course completion.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Courses Section */}
      <section className="courses-preview-section section">
        <div className="container">
          <h2 className="section-title">Featured Courses</h2>
          <div className="grid grid-4">
            {previewCourses.map((course) => (
              <div className="card" key={course.id}>
                <img src={course.image} alt={course.title} className="card-img" />
                <div className="card-content">
                  <h3 className="card-title">{course.title}</h3>
                  <p className="card-desc">{course.desc}</p>
                  <Link to={`/courses/${course.id}`} className="btn btn-outline card-btn">
                    Learn More
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>



      {/* Events Preview Section */}
      <section className="events-preview-section section">
        <div className="container">
          <h2 className="section-title">Upcoming Events</h2>
          <div className="grid grid-3">
            {previewEvents.map((event) => (
              <div className="card" key={event.id}>
                <img src={event.image} alt={event.name} className="card-img" />
                <div className="card-content">
                  <h3 className="card-title">{event.name}</h3>
                  <div className="event-date">
                    <span className="date-icon">📅</span> {event.date}
                  </div>
                  <Link to={`/events/${event.id}`} className="btn btn-primary card-btn">
                    Register Now
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials-section section">
        <div className="container testimonials-container">
          <div className="testimonial-slide-wrapper">
            {/* Left Column: Blank Image Container (no image) */}
            <div className="testimonial-image-column">
              <div className="testimonial-blank-image">
                <div className="placeholder-icon">🎓</div>
              </div>
            </div>
            
            {/* Right Column: Testimonial details */}
            <div className="testimonial-content-column">
              <span className="testimonial-sub">TOP STUDENTS</span>
              <h2 className="testimonial-title">Our students say</h2>
              
              <div className="testimonial-quote-box">
                <h3 className="testimonial-student-name">{testimonials[activeSlide].name}</h3>
                <span className="testimonial-student-course">{testimonials[activeSlide].role}</span>
                <p className="testimonial-quote-text">
                  "{testimonials[activeSlide].quote}"
                </p>
              </div>
              
              {/* Carousel Dot Indicators */}
              <div className="testimonial-dots">
                {testimonials.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveSlide(index)}
                    className={`testimonial-dot ${activeSlide === index ? 'active' : ''}`}
                    aria-label={`Go to slide ${index + 1}`}
                  ></button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
