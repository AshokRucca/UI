import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import apiConfig, { getHeaders } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import './Courses.css';

// Import images from assets folder
import reactImg from '../assets/courses/react.jpg';
import pythonImg from '../assets/courses/python.jpg';
import jsImg from '../assets/courses/javascript.jpg';
import javaImg from '../assets/courses/java.jpg';
import htmlcssImg from '../assets/courses/htmlcss.jpg';
import dsImg from '../assets/courses/datascience.jpg';
import mlImg from '../assets/courses/ml.jpg';
import cloudImg from '../assets/courses/cloud.jpg';

// Match titles to local asset images dynamically
export const getCourseImage = (title = '') => {
  const t = title.toLowerCase();
  if (t.includes('react')) return reactImg;
  if (t.includes('python')) return pythonImg;
  if (t.includes('javascript') || t.includes('js')) return jsImg;
  if (t.includes('java')) return javaImg;
  if (t.includes('html') || t.includes('css')) return htmlcssImg;
  if (t.includes('data') || t.includes('science')) return dsImg;
  if (t.includes('learning') || t.includes('intelligence') || t.includes('ai') || t.includes('ml')) return mlImg;
  if (t.includes('cloud') || t.includes('aws') || t.includes('network')) return cloudImg;
  return reactImg; // Default fallback
};

// Master fallback data array for all courses
export const coursesData = [
  {
    id: 1,
    title: 'Web Development',
    instructor: 'Sarah Jenkins',
    duration: '10 Weeks',
    level: 'Beginner to Intermediate',
    desc: 'Build modern responsive websites using HTML, CSS, JavaScript, and React.',
    image: reactImg,
    skills: ['HTML5 & CSS3', 'Flexbox & Grid', 'JavaScript DOM', 'React Components', 'Responsive Layouts']
  },
  {
    id: 2,
    title: 'Python Programming',
    instructor: 'Dr. Charles Vance',
    duration: '8 Weeks',
    level: 'Beginner',
    desc: 'Master python coding from fundamentals to advanced scripting and object oriented principles.',
    image: pythonImg,
    skills: ['Variables & Types', 'Loops & Control', 'Functions & Modules', 'OOP in Python', 'File Operations']
  },
  {
    id: 3,
    title: 'Data Science',
    instructor: 'Sophia Patel',
    duration: '12 Weeks',
    level: 'Advanced',
    desc: 'Analyze, clean, and visualize complex data structures using Pandas, NumPy, and Matplotlib.',
    image: dsImg,
    skills: ['Python Data Stack', 'Data Cleaning', 'Data Visualization', 'Statistical Analysis', 'Intro to Modeling']
  },
  {
    id: 4,
    title: 'Artificial Intelligence',
    instructor: 'Prof. David Karr',
    duration: '12 Weeks',
    level: 'Advanced',
    desc: 'Understand deep neural networks, machine learning models, and cognitive computing concepts.',
    image: mlImg,
    skills: ['Neural Networks', 'Supervised Learning', 'Natural Language Processing', 'Deep Learning Frameworks', 'AI Ethics']
  },
  {
    id: 5,
    title: 'HTML & CSS',
    instructor: 'Jane Doe',
    duration: '6 Weeks',
    level: 'Beginner',
    desc: 'Learn the foundational languages of the web to structure and style modern websites from scratch.',
    image: htmlcssImg,
    skills: ['Semantic HTML', 'CSS Selectors', 'Box Model', 'Flexbox Alignment', 'Basic Transitions']
  },
  {
    id: 6,
    title: 'JavaScript',
    instructor: 'Alex Mercer',
    duration: '8 Weeks',
    level: 'Intermediate',
    desc: 'Master the programming language of the browser. Understand functions, arrays, DOM, and ES6+ features.',
    image: jsImg,
    skills: ['ES6+ Features', 'DOM Manipulation', 'Event Listeners', 'Asynchronous JS', 'API Data Fetching']
  },
  {
    id: 7,
    title: 'React JS',
    instructor: 'Emily Rodriguez',
    duration: '10 Weeks',
    level: 'Intermediate',
    desc: 'Build highly interactive single page applications using components, state, hooks, and routing.',
    image: reactImg,
    skills: ['Components & JSX', 'Props & State', 'React Hooks', 'React Router', 'Form Management']
  },
  {
    id: 8,
    title: 'Python Essentials',
    instructor: 'Dr. Charles Vance',
    duration: '8 Weeks',
    level: 'Beginner',
    desc: 'Learn basic scripting, variables, loop structures, and advanced object-oriented features in Python.',
    image: pythonImg,
    skills: ['Variables & Data Types', 'Loops & Decisions', 'Functions', 'Object-Oriented Coding', 'Exception Handling']
  },
  {
    id: 9,
    title: 'Java Masterclass',
    instructor: 'Michael Cole',
    duration: '10 Weeks',
    level: 'Intermediate',
    desc: 'Master fundamentals of Java programming. Build application architectures, backend databases, and OOP models.',
    image: javaImg,
    skills: ['Java Syntax', 'Classes & Interfaces', 'Exception Handling', 'Collections Framework', 'File I/O Streams']
  },
  {
    id: 10,
    title: 'Machine Learning',
    instructor: 'Prof. David Karr',
    duration: '12 Weeks',
    level: 'Advanced',
    desc: 'Build models to predict futures, perform regression, cluster data points, and understand neural networks.',
    image: mlImg,
    skills: ['Regression & Classification', 'Clustering Algorithms', 'Feature Engineering', 'Model Tuning', 'TensorFlow Basics']
  },
  {
    id: 11,
    title: 'Cloud Computing',
    instructor: 'Ryan Reynolds',
    duration: '8 Weeks',
    level: 'Intermediate',
    desc: 'Learn virtual networking, cloud systems databases, microservices, containerization, and AWS architecture.',
    image: cloudImg,
    skills: ['AWS Services', 'Docker Containerization', 'Cloud Storage', 'Microservices Architecture', 'CI/CD Pipelines']
  }
];

const Courses = () => {
  const { token } = useContext(AuthContext);

  // Fallback courses (subset of master data)
  const fallbackCourses = coursesData.filter(c => [5, 6, 7, 8, 9, 3, 10, 11].includes(c.id));

  // Dynamic state for Course Hierarchy
  const [departments, setDepartments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [domains, setDomains] = useState([]);
  const [tracks, setTracks] = useState([]);

  // Selections
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedCat, setSelectedCat] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('');
  const [selectedTrack, setSelectedTrack] = useState('');

  // Course content state
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [errorText, setErrorText] = useState('');

  // Fetch Departments on Mount
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const res = await fetch(apiConfig.departments, { headers: getHeaders(token) });
        const data = await res.json();
        if (res.ok || data.success) {
          const list = data.departments || (Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : []));
          setDepartments(list);
        }
      } catch (err) {
        console.error('Failed to load departments', err);
      }
    };
    fetchDepartments();
  }, [token]);

  // Fetch Categories when Dept changes
  useEffect(() => {
    if (!selectedDept) {
      setCategories([]);
      return;
    }
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${apiConfig.categories}?departmentId=${selectedDept}`, { headers: getHeaders(token) });
        const data = await res.json();
        if (res.ok || data.success) {
          const list = data.categories || (Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : []));
          setCategories(list);
        }
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    };
    fetchCategories();
    setSelectedCat('');
    setSelectedDomain('');
    setSelectedTrack('');
  }, [selectedDept, token]);

  // Fetch Domains when Cat changes
  useEffect(() => {
    if (!selectedCat) {
      setDomains([]);
      return;
    }
    const fetchDomains = async () => {
      try {
        const res = await fetch(`${apiConfig.domains}?categoryId=${selectedCat}`, { headers: getHeaders(token) });
        const data = await res.json();
        if (res.ok || data.success) {
          const list = data.domains || (Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : []));
          setDomains(list);
        }
      } catch (err) {
        console.error('Failed to load domains', err);
      }
    };
    fetchDomains();
    setSelectedDomain('');
    setSelectedTrack('');
  }, [selectedCat, token]);

  // Fetch Tracks when Domain changes
  useEffect(() => {
    if (!selectedDomain) {
      setTracks([]);
      return;
    }
    const fetchTracks = async () => {
      try {
        const res = await fetch(`${apiConfig.tracks}?domainId=${selectedDomain}`, { headers: getHeaders(token) });
        const data = await res.json();
        if (res.ok || data.success) {
          const list = data.tracks || (Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : []));
          setTracks(list);
        }
      } catch (err) {
        console.error('Failed to load tracks', err);
      }
    };
    fetchTracks();
    setSelectedTrack('');
  }, [selectedDomain, token]);

  // Fetch Courses when Track changes
  useEffect(() => {
    if (!selectedTrack) {
      setCourses([]);
      return;
    }
    const fetchCourses = async () => {
      setLoadingCourses(true);
      setErrorText('');
      try {
        const res = await fetch(`${apiConfig.courses}?trackId=${selectedTrack}`, { headers: getHeaders(token) });
        const data = await res.json();
        if (res.ok || data.success) {
          const list = data.courses || (Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : []));
          setCourses(list);
        } else {
          setErrorText(data.error || 'Failed to load track courses.');
        }
      } catch (err) {
        console.error(err);
        setErrorText('Failed to reach course directory server.');
      } finally {
        setLoadingCourses(false);
      }
    };
    fetchCourses();
  }, [selectedTrack, token]);

  const handleClearFilters = () => {
    setSelectedDept('');
    setSelectedCat('');
    setSelectedDomain('');
    setSelectedTrack('');
    setCourses([]);
  };

  // Decide what to display
  const hasSelection = !!selectedTrack;
  const isDisplayingFallback = !hasSelection;
  const displayList = hasSelection ? courses : fallbackCourses;

  return (
    <div className="courses-page section">
      <div className="container">
        <h1 className="section-title">Academic Courses</h1>
        <p className="courses-subtitle">
          Explore our structured paths or search through learning domains to enroll.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '30px', marginTop: '20px' }}>
          
          {/* Left Panel: Course Hierarchy Navigator */}
          <div style={{
            background: 'var(--white)',
            border: '1px solid var(--border-gray)',
            borderRadius: 'var(--border-radius-lg)',
            padding: '24px',
            boxShadow: 'var(--shadow-sm)',
            height: 'fit-content'
          }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '16px', color: 'var(--text-dark)' }}>
              Course Explorer
            </h3>

            {/* Department */}
            <div style={{ marginBottom: '14px' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Department</label>
              <select 
                value={selectedDept} 
                onChange={(e) => setSelectedDept(e.target.value)}
                style={{ width: '100%', padding: '10px', marginTop: '4px', border: '1px solid var(--border-gray)', borderRadius: '6px', fontSize: '0.9rem' }}
              >
                <option value="">-- Select Department --</option>
                {departments.map(d => (
                  <option key={d._id} value={d._id}>{d.name}</option>
                ))}
              </select>
            </div>

            {/* Category */}
            <div style={{ marginBottom: '14px' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Category</label>
              <select 
                value={selectedCat} 
                onChange={(e) => setSelectedCat(e.target.value)}
                disabled={!selectedDept}
                style={{ width: '100%', padding: '10px', marginTop: '4px', border: '1px solid var(--border-gray)', borderRadius: '6px', fontSize: '0.9rem' }}
              >
                <option value="">-- Select Category --</option>
                {categories.map(c => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Domain */}
            <div style={{ marginBottom: '14px' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Domain</label>
              <select 
                value={selectedDomain} 
                onChange={(e) => setSelectedDomain(e.target.value)}
                disabled={!selectedCat}
                style={{ width: '100%', padding: '10px', marginTop: '4px', border: '1px solid var(--border-gray)', borderRadius: '6px', fontSize: '0.9rem' }}
              >
                <option value="">-- Select Domain --</option>
                {domains.map(d => (
                  <option key={d._id} value={d._id}>{d.name}</option>
                ))}
              </select>
            </div>

            {/* Track */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Track</label>
              <select 
                value={selectedTrack} 
                onChange={(e) => setSelectedTrack(e.target.value)}
                disabled={!selectedDomain}
                style={{ width: '100%', padding: '10px', marginTop: '4px', border: '1px solid var(--border-gray)', borderRadius: '6px', fontSize: '0.9rem' }}
              >
                <option value="">-- Select Track --</option>
                {tracks.map(t => (
                  <option key={t._id} value={t._id}>{t.name}</option>
                ))}
              </select>
            </div>

            {hasSelection && (
              <button onClick={handleClearFilters} className="btn btn-outline" style={{ width: '100%', padding: '8px' }}>
                Reset Filters
              </button>
            )}
          </div>

          {/* Right Panel: Course Cards Grid */}
          <div>
            {loadingCourses ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '300px' }}>
                <div className="adm-spinner" />
                <p style={{ marginTop: '12px', color: 'var(--text-muted)', fontWeight: 'bold' }}>Fetching courses in track...</p>
              </div>
            ) : errorText ? (
              <div style={{ color: '#e74c3c', textAlign: 'center', padding: '40px 0' }}>
                <h3>⚠️ Failed to load courses</h3>
                <p>{errorText}</p>
              </div>
            ) : displayList.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <h3>No courses found in this track</h3>
                <p>Try exploring another path or clear filters.</p>
              </div>
            ) : (
              <div>
                {isDisplayingFallback && (
                  <div style={{ padding: '8px 16px', background: '#fef3c7', borderLeft: '4px solid #f59e0b', borderRadius: '4px', marginBottom: '20px', fontSize: '0.85rem', color: '#b45309', fontWeight: 'bold' }}>
                    💡 Displaying fallback catalog. Select a track in the explorer to browse dynamic paths.
                  </div>
                )}
                
                <div className="grid grid-3">
                  {displayList.map((course) => {
                    const id = course._id || course.id;
                    const title = course.name || course.title;
                    const desc = course.description || course.desc;
                    const image = course.image || getCourseImage(title);

                    return (
                      <div className="card" key={id}>
                        <div style={{ position: 'relative' }}>
                          <img src={image} alt={title} className="card-img" />
                          {!isDisplayingFallback && (
                            <span style={{ position: 'absolute', top: '12px', left: '12px', backgroundColor: 'var(--primary-purple)', color: '#fff', fontSize: '0.7rem', padding: '3px 8px', borderRadius: '4px', fontWeight: '800', textTransform: 'uppercase' }}>
                              Dynamic Path
                            </span>
                          )}
                        </div>
                        <div className="card-content">
                          <h3 className="card-title">{title}</h3>
                          <p className="card-desc">{desc?.substring(0, 100) || 'No course description available.'}...</p>
                          <Link to={`/courses/${id}`} className="btn btn-outline card-btn" style={{ marginTop: 'auto' }}>
                            Learn More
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

      </div>
    </div>
  );
};

export default Courses;
