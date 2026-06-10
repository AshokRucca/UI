// Import images from assets folder
import reactImg from '../assets/courses/react.jpg';
import pythonImg from '../assets/courses/python.jpg';
import jsImg from '../assets/courses/javascript.jpg';
import javaImg from '../assets/courses/java.jpg';
import htmlcssImg from '../assets/courses/htmlcss.jpg';
import dsImg from '../assets/courses/datascience.jpg';
import mlImg from '../assets/courses/ml.jpg';
import cloudImg from '../assets/courses/cloud.jpg';

// Helper to get matching image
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

export const departmentData = [
  {
    id: 'technical',
    name: 'Technical Department',
    categories: [
      {
        id: 'web-development',
        name: 'Web Development',
        domains: [
          {
            id: 'front-end',
            name: 'Front-End Development',
            tracks: [
              {
                id: 'html',
                name: 'HTML',
                instructor: 'Sarah Jenkins',
                duration: '4 Weeks',
                level: 'Beginner',
                desc: 'Master the building blocks of web development with HTML5. Structuring pages, tags, tables, forms, and modern semantic elements.',
                image: htmlcssImg,
                skills: ['Semantic Markup', 'HTML5 Forms & Inputs', 'Media elements', 'Web Accessibility'],
                modules: [
                  {
                    id: 'html-m1',
                    name: 'Tutorials',
                    submodules: [
                      { id: 'html-sm1', name: '1.1 Introduction to Semantic HTML' },
                      { id: 'html-sm2', name: '1.2 Understanding Tags, Attributes and Elements' },
                      { id: 'html-sm3', name: '1.3 Document Structure and Meta Tags' }
                    ]
                  },
                  {
                    id: 'html-m2',
                    name: 'Videos',
                    submodules: [
                      { id: 'html-sm4', name: '2.1 Coding HTML5 Forms & Inputs' },
                      { id: 'html-sm5', name: '2.2 Semantic Layout Elements Explained' }
                    ]
                  },
                  {
                    id: 'html-m3',
                    name: 'Assignments',
                    submodules: [
                      { id: 'html-sm6', name: '3.1 Create a Semantic Portfolio Template' }
                    ]
                  },
                  {
                    id: 'html-m4',
                    name: 'Quizzes',
                    submodules: [
                      { id: 'html-sm7', name: '4.1 HTML5 Semantics & Attributes Test' }
                    ]
                  },
                  {
                    id: 'html-m5',
                    name: 'Projects',
                    submodules: [
                      { id: 'html-sm8', name: '5.1 Build an Accessible Registration Portal' }
                    ]
                  }
                ]
              },
              {
                id: 'css',
                name: 'CSS',
                instructor: 'Sarah Jenkins',
                duration: '6 Weeks',
                level: 'Beginner to Intermediate',
                desc: 'Style your websites like a professional. Learn Cascading Style Sheets, Box Model, Flexbox, Grid, transitions, and responsive layouts.',
                image: htmlcssImg,
                skills: ['Box Model', 'Flexbox & CSS Grid', 'CSS Variables', 'Responsive Media Queries'],
                modules: [
                  {
                    id: 'css-m1',
                    name: 'Tutorials',
                    submodules: [
                      { id: 'css-sm1', name: '1.1 CSS Selectors & Combinators' },
                      { id: 'css-sm2', name: '1.2 Box Model: Margin, Padding & Borders' }
                    ]
                  },
                  {
                    id: 'css-m2',
                    name: 'Videos',
                    submodules: [
                      { id: 'css-sm3', name: '2.1 Mastering CSS Flexbox Alignment' },
                      { id: 'css-sm4', name: '2.2 Building Complex Grids' }
                    ]
                  },
                  {
                    id: 'css-m3',
                    name: 'Assignments',
                    submodules: [
                      { id: 'css-sm5', name: '3.1 Responsive Card Grid Layout' }
                    ]
                  },
                  {
                    id: 'css-m4',
                    name: 'Quizzes',
                    submodules: [
                      { id: 'css-sm6', name: '4.1 Grid vs Flexbox Selector Test' }
                    ]
                  },
                  {
                    id: 'css-m5',
                    name: 'Projects',
                    submodules: [
                      { id: 'css-sm7', name: '5.1 Code a Fully Responsive Landing Page' }
                    ]
                  }
                ]
              },
              {
                id: 'javascript',
                name: 'JavaScript',
                instructor: 'Alex Mercer',
                duration: '8 Weeks',
                level: 'Intermediate',
                desc: 'Bring websites to life with programming logic. Understand variables, functions, scopes, DOM manipulations, ES6+ features, and AJAX requests.',
                image: jsImg,
                skills: ['DOM Manipulation', 'Event Loops & Listeners', 'ES6+ Syntax', 'Asynchronous JS (Promises, async/await)'],
                modules: [
                  {
                    id: 'js-m1',
                    name: 'Tutorials',
                    submodules: [
                      { id: 'js-sm1', name: '1.1 JS Types, Variables & Expressions' },
                      { id: 'js-sm2', name: '1.2 Scope & Closures in Javascript' }
                    ]
                  },
                  {
                    id: 'js-m2',
                    name: 'Videos',
                    submodules: [
                      { id: 'js-sm3', name: '2.1 Async Flow, Promises, & Fetch API' },
                      { id: 'js-sm4', name: '2.2 DOM Traversal and Event Bubbling' }
                    ]
                  },
                  {
                    id: 'js-m3',
                    name: 'Assignments',
                    submodules: [
                      { id: 'js-sm5', name: '3.1 Interactive To-Do List Application' }
                    ]
                  },
                  {
                    id: 'js-m4',
                    name: 'Quizzes',
                    submodules: [
                      { id: 'js-sm6', name: '4.1 Asynchronous JS & API Quizzing' }
                    ]
                  },
                  {
                    id: 'js-m5',
                    name: 'Projects',
                    submodules: [
                      { id: 'js-sm7', name: '5.1 Build a Weather Forecast Dashboard' }
                    ]
                  }
                ]
              },
              {
                id: 'react',
                name: 'React',
                instructor: 'Emily Rodriguez',
                duration: '10 Weeks',
                level: 'Intermediate',
                desc: 'Build robust single page applications with components, JSX, state, props, lifecycle hooks, routing, and context API.',
                image: reactImg,
                skills: ['JSX & Components', 'React Hooks', 'Routing with React Router', 'Global Context State'],
                modules: [
                  {
                    id: 'react-m1',
                    name: 'Tutorials',
                    submodules: [
                      { id: 'react-sm1', name: '1.1 Intro to JSX and Virtual DOM' },
                      { id: 'react-sm2', name: '1.2 Functional Components and Props' }
                    ]
                  },
                  {
                    id: 'react-m2',
                    name: 'Videos',
                    submodules: [
                      { id: 'react-sm3', name: '2.1 Mastering state with useState and useEffect' },
                      { id: 'react-sm4', name: '2.2 Routing & Navigation with React Router' }
                    ]
                  },
                  {
                    id: 'react-m3',
                    name: 'Assignments',
                    submodules: [
                      { id: 'react-sm5', name: '3.1 Build a Dynamic Course Catalogue Filter' }
                    ]
                  },
                  {
                    id: 'react-m4',
                    name: 'Quizzes',
                    submodules: [
                      { id: 'react-sm6', name: '4.1 Hooks Lifecycle & Context API Assessment' }
                    ]
                  },
                  {
                    id: 'react-m5',
                    name: 'Projects',
                    submodules: [
                      { id: 'react-sm7', name: '5.1 Develop a Collaborative Project Board' }
                    ]
                  }
                ]
              }
            ]
          },
          {
            id: 'back-end',
            name: 'Back-End Development',
            tracks: [
              {
                id: 'nodejs',
                name: 'Node.js',
                instructor: 'Alex Mercer',
                duration: '6 Weeks',
                level: 'Intermediate',
                desc: 'Execute JavaScript outside the browser. Learn server-side programming, file systems, events, node packet manager (npm), and streams.',
                image: javaImg,
                skills: ['Node Runtime Engine', 'File System Operations', 'Event Emitters', 'HTTP Servers'],
                modules: [
                  {
                    id: 'node-m1',
                    name: 'Tutorials',
                    submodules: [
                      { id: 'node-sm1', name: '1.1 V8 Engine & Node Runtime Environment' },
                      { id: 'node-sm2', name: '1.2 Asynchronous File System Operations' }
                    ]
                  },
                  {
                    id: 'node-m2',
                    name: 'Videos',
                    submodules: [
                      { id: 'node-sm3', name: '2.1 Creating Custom Local HTTP Servers' }
                    ]
                  },
                  {
                    id: 'node-m3',
                    name: 'Assignments',
                    submodules: [
                      { id: 'node-sm4', name: '3.1 CLI File Backup Automation Script' }
                    ]
                  },
                  {
                    id: 'node-m4',
                    name: 'Projects',
                    submodules: [
                      { id: 'node-sm5', name: '4.1 Command Line Task Scheduler Tool' }
                    ]
                  }
                ]
              },
              {
                id: 'expressjs',
                name: 'Express.js',
                instructor: 'Michael Cole',
                duration: '6 Weeks',
                level: 'Intermediate',
                desc: 'Build scalable web backends. Create APIs, handle routing, implement middlewares, handle error responses, and design controllers.',
                image: javaImg,
                skills: ['REST API Design', 'Express Middleware', 'Router handling', 'Backend validations'],
                modules: [
                  {
                    id: 'exp-m1',
                    name: 'Tutorials',
                    submodules: [
                      { id: 'exp-sm1', name: '1.1 REST Architecture & API Routing' },
                      { id: 'exp-sm2', name: '1.2 Writing Custom Express Middleware' }
                    ]
                  },
                  {
                    id: 'exp-m2',
                    name: 'Videos',
                    submodules: [
                      { id: 'exp-sm3', name: '2.1 Designing Secure User Router Handlers' }
                    ]
                  },
                  {
                    id: 'exp-m3',
                    name: 'Assignments',
                    submodules: [
                      { id: 'exp-sm4', name: '3.1 Create a Dynamic Product Catalog API' }
                    ]
                  },
                  {
                    id: 'exp-m4',
                    name: 'Projects',
                    submodules: [
                      { id: 'exp-sm5', name: '4.1 E-Commerce Backend Service API' }
                    ]
                  }
                ]
              },
              {
                id: 'mongodb',
                name: 'MongoDB',
                instructor: 'Sophia Patel',
                duration: '6 Weeks',
                level: 'Intermediate to Advanced',
                desc: 'NoSQL document database fundamentals. Understand collections, documents, indexing, aggregation pipelines, and schema validation.',
                image: dsImg,
                skills: ['NoSQL Databases', 'Mongoose ODM schema modeling', 'Aggregation Pipeline', 'Index optimization'],
                modules: [
                  {
                    id: 'mongo-m1',
                    name: 'Tutorials',
                    submodules: [
                      { id: 'mongo-sm1', name: '1.1 NoSQL Document Theory & Structure' },
                      { id: 'mongo-sm2', name: '1.2 Mongoose Schema Definitions & Relationships' }
                    ]
                  },
                  {
                    id: 'mongo-m2',
                    name: 'Videos',
                    submodules: [
                      { id: 'mongo-sm3', name: '2.1 Query Aggregation Pipelines Demystified' }
                    ]
                  },
                  {
                    id: 'mongo-m3',
                    name: 'Assignments',
                    submodules: [
                      { id: 'mongo-sm4', name: '3.1 Write CRUD Operations with Mongoose ODM' }
                    ]
                  },
                  {
                    id: 'mongo-m4',
                    name: 'Projects',
                    submodules: [
                      { id: 'mongo-sm5', name: '4.1 Complex User Analytics Dashboard Database' }
                    ]
                  }
                ]
              },
              {
                id: 'sql',
                name: 'SQL',
                instructor: 'Dr. Charles Vance',
                duration: '8 Weeks',
                level: 'Intermediate',
                desc: 'Master relational databases. Learn schemas, tables, primary/foreign keys, joins, subqueries, grouping, and query optimizations.',
                image: javaImg,
                skills: ['Relational Database Normalization', 'SQL Join queries', 'Grouping and Filters', 'Transaction logs'],
                modules: [
                  {
                    id: 'sql-m1',
                    name: 'Tutorials',
                    submodules: [
                      { id: 'sql-sm1', name: '1.1 Database Normalization & Primary/Foreign Keys' },
                      { id: 'sql-sm2', name: '1.2 Subqueries & CTEs in SQL queries' }
                    ]
                  },
                  {
                    id: 'sql-m2',
                    name: 'Videos',
                    submodules: [
                      { id: 'sql-sm3', name: '2.1 Mastering Inner/Outer Joins visually' }
                    ]
                  },
                  {
                    id: 'sql-m3',
                    name: 'Assignments',
                    submodules: [
                      { id: 'sql-sm4', name: '3.1 Normalizing an Online Book Store DB Schema' }
                    ]
                  },
                  {
                    id: 'sql-m4',
                    name: 'Projects',
                    submodules: [
                      { id: 'sql-sm5', name: '4.1 Complete SQL database for a Library System' }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'data-science',
        name: 'Data Science',
        tracks: [
          {
            id: 'data-science-foundation',
            name: 'Data Science Foundation',
            instructor: 'Sophia Patel',
            duration: '12 Weeks',
            level: 'Advanced',
            desc: 'Understand statistics, NumPy, Pandas, data cleaning, analysis, and data visualization using Matplotlib/Seaborn.',
            image: dsImg,
            skills: ['Python Libraries (Pandas, NumPy)', 'Data Analytics', 'Statistical Inference', 'Data Visualizations'],
            modules: [
              {
                id: 'ds-m1',
                name: 'Tutorials',
                submodules: [
                  { id: 'ds-sm1', name: '1.1 Python NumPy Array Manipulation' },
                  { id: 'ds-sm2', name: '1.2 Data Structures and Series in Pandas' }
                ]
              },
              {
                id: 'ds-m2',
                name: 'Videos',
                submodules: [
                  { id: 'ds-sm3', name: '2.1 Data Cleaning & Handling Missing Values' }
                ]
              },
              {
                id: 'ds-m3',
                name: 'Assignments',
                submodules: [
                  { id: 'ds-sm4', name: '3.1 Visualizing Trends in Global Temperature Datasets' }
                ]
              },
              {
                id: 'ds-m4',
                name: 'Projects',
                submodules: [
                  { id: 'ds-sm5', name: '4.1 Analyze & Predict E-Commerce Sales Trends' }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'artificial-intelligence',
        name: 'Artificial Intelligence',
        tracks: [
          {
            id: 'ai-machine-learning',
            name: 'Artificial Intelligence & Machine Learning',
            instructor: 'Prof. David Karr',
            duration: '12 Weeks',
            level: 'Advanced',
            desc: 'Neural networks, supervised & unsupervised machine learning, natural language processing, and deep learning algorithms.',
            image: mlImg,
            skills: ['Neural Networks', 'Supervised Learning', 'NLP', 'TensorFlow Basics'],
            modules: [
              {
                id: 'ai-m1',
                name: 'Tutorials',
                submodules: [
                  { id: 'ai-sm1', name: '1.1 Linear and Logistic Regression Models' },
                  { id: 'ai-sm2', name: '1.2 Building Simple Single-Layer Perceptrons' }
                ]
              },
              {
                id: 'ai-m2',
                name: 'Videos',
                submodules: [
                  { id: 'ai-sm3', name: '2.1 Training Neural Networks in TensorFlow' }
                ]
              },
              {
                id: 'ai-m3',
                name: 'Assignments',
                submodules: [
                  { id: 'ai-sm4', name: '3.1 Document Text Sentiment Classifier Model' }
                ]
              },
              {
                id: 'ai-m4',
                name: 'Projects',
                submodules: [
                  { id: 'ai-sm5', name: '4.1 Self-driving Car Obstacle Detection AI' }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'cloud-computing',
        name: 'Cloud Computing',
        instructor: 'Ryan Reynolds',
        duration: '8 Weeks',
        level: 'Intermediate',
        desc: 'Learn virtual networking, cloud systems databases, microservices, containerization, and AWS architecture.',
        image: cloudImg,
        skills: ['AWS Architectures', 'Docker Containers', 'Serverless APIs', 'CI/CD Flow'],
        tracks: [
          {
            id: 'cloud-computing-essentials',
            name: 'Cloud Computing Essentials',
            instructor: 'Ryan Reynolds',
            duration: '8 Weeks',
            level: 'Intermediate',
            desc: 'Cloud services, AWS, network virtualization, microservices architectures, containers, and deployment models.',
            image: cloudImg,
            skills: ['AWS architectures', 'Docker Containers', 'Microservices', 'CI/CD Pipelines'],
            modules: [
              {
                id: 'cloud-m1',
                name: 'Tutorials',
                submodules: [
                  { id: 'cloud-sm1', name: '1.1 Cloud Types: SaaS, PaaS, and IaaS' },
                  { id: 'cloud-sm2', name: '1.2 Launching Linux Virtual Machines on EC2' }
                ]
              },
              {
                id: 'cloud-m2',
                name: 'Videos',
                submodules: [
                  { id: 'cloud-sm3', name: '2.1 Dockerizing Web Applications' }
                ]
              },
              {
                id: 'cloud-m3',
                name: 'Assignments',
                submodules: [
                  { id: 'cloud-sm4', name: '3.1 Set up GitHub Actions CI/CD to AWS EC2' }
                ]
              },
              {
                id: 'cloud-m4',
                name: 'Projects',
                submodules: [
                  { id: 'cloud-sm5', name: '4.1 Highly Available Multi-tier E-commerce Web App' }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'cyber-security',
        name: 'Cyber Security',
        tracks: [
          {
            id: 'cyber-security-defense',
            name: 'Cyber Security & Network Defense',
            instructor: 'Prof. David Karr',
            duration: '10 Weeks',
            level: 'Advanced',
            desc: 'Identify threats, secure firewalls, explore penetration testing, ethical hacking, and encryption protocols.',
            image: cloudImg,
            skills: ['Firewalls', 'Security Policies', 'Penetration Testing', 'Cryptography'],
            modules: [
              {
                id: 'cyber-m1',
                name: 'Tutorials',
                submodules: [
                  { id: 'cyber-sm1', name: '1.1 Network Architecture Vulnerabilities' },
                  { id: 'cyber-sm2', name: '1.2 Symmetric and Asymmetric Key Encryption' }
                ]
              },
              {
                id: 'cyber-m2',
                name: 'Videos',
                submodules: [
                  { id: 'cyber-sm3', name: '2.1 Penetration Testing with Kali Linux' }
                ]
              },
              {
                id: 'cyber-m3',
                name: 'Assignments',
                submodules: [
                  { id: 'cyber-sm4', name: '3.1 Configuring Linux Firewalls & Logs' }
                ]
              },
              {
                id: 'cyber-m4',
                name: 'Projects',
                submodules: [
                  { id: 'cyber-sm5', name: '4.1 Secure Server Network Hardening Setup' }
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'non-technical',
    name: 'Non-Technical Department',
    categories: [
      {
        id: 'communication-skills',
        name: 'Communication Skills',
        tracks: [
          {
            id: 'communication-skills-course',
            name: 'Communication Skills Masterclass',
            instructor: 'Emily Rodriguez',
            duration: '4 Weeks',
            level: 'Beginner',
            desc: 'Develop verbal fluency, formal writing, listening comprehension, active feedback, and business correspondence skills.',
            image: reactImg,
            skills: ['Verbal Fluency', 'Email Etiquette', 'Active Listening', 'Public Speaking'],
            modules: [
              {
                id: 'comm-m1',
                name: 'Tutorials',
                submodules: [
                  { id: 'comm-sm1', name: '1.1 Foundations of Effective Communication' },
                  { id: 'comm-sm2', name: '1.2 Professional Written Correspondence' }
                ]
              },
              {
                id: 'comm-m2',
                name: 'Videos',
                submodules: [
                  { id: 'comm-sm3', name: '2.1 Master Body Language & Public Speaking' }
                ]
              },
              {
                id: 'comm-m3',
                name: 'Assignments',
                submodules: [
                  { id: 'comm-sm4', name: '3.1 Drafting Business Proposals and Letters' }
                ]
              },
              {
                id: 'comm-m4',
                name: 'Assessments',
                submodules: [
                  { id: 'comm-sm5', name: '4.1 Verbal Fluency & Presentation Evaluation' }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'aptitude-training',
        name: 'Aptitude Training',
        tracks: [
          {
            id: 'aptitude-training-course',
            name: 'Quantitative & Logical Aptitude Training',
            instructor: 'Dr. Charles Vance',
            duration: '8 Weeks',
            level: 'Intermediate',
            desc: 'Prepare for placement assessments. Solve numerical problems, logical reasoning puzzles, data interpretation grids, and patterns.',
            image: pythonImg,
            skills: ['Quantitative Aptitude', 'Data Interpretation', 'Logical Reasoning', 'Math shortcuts'],
            modules: [
              {
                id: 'apt-m1',
                name: 'Tutorials',
                submodules: [
                  { id: 'apt-sm1', name: '1.1 Fast Math Arithmetic & Percentages' },
                  { id: 'apt-sm2', name: '1.2 Syllogisms & Logical Sequences' }
                ]
              },
              {
                id: 'apt-m2',
                name: 'Videos',
                submodules: [
                  { id: 'apt-sm3', name: '2.1 Data Interpretation Graphs & Tables' }
                ]
              },
              {
                id: 'apt-m3',
                name: 'Assignments',
                submodules: [
                  { id: 'apt-sm4', name: '3.1 Logical Deductions Practice Sheets' }
                ]
              },
              {
                id: 'apt-m4',
                name: 'Mock Tests',
                submodules: [
                  { id: 'apt-sm5', name: '4.1 Full-Length Placement Aptitude Test' }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'personality-development',
        name: 'Personality Development',
        tracks: [
          {
            id: 'personality-development-course',
            name: 'Personality Development & Grooming',
            instructor: 'Jane Doe',
            duration: '4 Weeks',
            level: 'Beginner',
            desc: 'Build confidence, manage social etiquette, explore professional body language, and develop positive habits.',
            image: reactImg,
            skills: ['Confidence Building', 'Social Etiquette', 'Body Language', 'Habit Building'],
            modules: [
              {
                id: 'pd-m1',
                name: 'Tutorials',
                submodules: [
                  { id: 'pd-sm1', name: '1.1 Self-Esteem and Positive Self-Talk' },
                  { id: 'pd-sm2', name: '1.2 Corporate Wardrobe & Dressing Etiquette' }
                ]
              },
              {
                id: 'pd-m2',
                name: 'Videos',
                submodules: [
                  { id: 'pd-sm3', name: '2.1 Posture, Eye Contact & Voice Modulation' }
                ]
              },
              {
                id: 'pd-m3',
                name: 'Assignments',
                submodules: [
                  { id: 'pd-sm4', name: '3.1 Designing a Personal Development Planner' }
                ]
              },
              {
                id: 'pd-m4',
                name: 'Assessments',
                submodules: [
                  { id: 'pd-sm5', name: '4.1 Habit Tracking Profile Presentation' }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'interview-preparation',
        name: 'Interview Preparation',
        tracks: [
          {
            id: 'interview-prep-course',
            name: 'Interview Preparation & Resume Writing',
            instructor: 'Alex Mercer',
            duration: '6 Weeks',
            level: 'Intermediate',
            desc: 'Build outstanding portfolios, write professional resumes, perform mock interviews, and master common behavioral responses.',
            image: jsImg,
            skills: ['Resume Formats', 'STAR Interview Technique', 'Salary Negotiation', 'Behavioral Interviews'],
            modules: [
              {
                id: 'ip-m1',
                name: 'Tutorials',
                submodules: [
                  { id: 'ip-sm1', name: '1.1 Resume Formatting & Keyword Optimization' },
                  { id: 'ip-sm2', name: '1.2 Mastering the STAR Method for Behavioral Questions' }
                ]
              },
              {
                id: 'ip-m2',
                name: 'Videos',
                submodules: [
                  { id: 'ip-sm3', name: '2.1 Mock Interviews: Failures and Successes' }
                ]
              },
              {
                id: 'ip-m3',
                name: 'Assignments',
                submodules: [
                  { id: 'ip-sm4', name: '3.1 Draft & Optimize Your Professional Resume' }
                ]
              },
              {
                id: 'ip-m4',
                name: 'Projects',
                submodules: [
                  { id: 'ip-sm5', name: '4.1 Video Mock Interview Record & Feedback' }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'soft-skills',
        name: 'Soft Skills',
        tracks: [
          {
            id: 'soft-skills-course',
            name: 'Soft Skills & Leadership Training',
            instructor: 'Sophia Patel',
            duration: '6 Weeks',
            level: 'Intermediate',
            desc: 'Master time management, group negotiation, crisis resolution, active teamwork, and leadership principles.',
            image: dsImg,
            skills: ['Time Management', 'Conflict Resolution', 'Emotional Intelligence', 'Teamwork'],
            modules: [
              {
                id: 'ss-m1',
                name: 'Tutorials',
                submodules: [
                  { id: 'ss-sm1', name: '1.1 Time Boxing & Eisenhower Matrix' },
                  { id: 'ss-sm2', name: '1.2 Principles of Emotional Intelligence' }
                ]
              },
              {
                id: 'ss-m2',
                name: 'Videos',
                submodules: [
                  { id: 'ss-sm3', name: '2.1 Resolving Team Conflicts constructively' }
                ]
              },
              {
                id: 'ss-m3',
                name: 'Assignments',
                submodules: [
                  { id: 'ss-sm4', name: '3.1 Leadership Styles Case Studies' }
                ]
              },
              {
                id: 'ss-m4',
                name: 'Projects',
                submodules: [
                  { id: 'ss-sm5', name: '4.1 Group Project Plan & Task Delegation Matrix' }
                ]
              }
            ]
          }
        ]
      }
    ]
  }
];

// Helper to flatten tracks for easy lookup
export const getCoursesFlatList = () => {
  const list = [];
  departmentData.forEach(dept => {
    dept.categories.forEach(cat => {
      if (cat.domains) {
        cat.domains.forEach(dom => {
          dom.tracks.forEach(track => {
            list.push({
              ...track,
              deptId: dept.id,
              catId: cat.id,
              domainId: dom.id,
              trackId: track.id,
              _id: track.id, // For route compatibility
              title: track.name // For UI compatibility
            });
          });
        });
      } else if (cat.tracks) {
        cat.tracks.forEach(track => {
          list.push({
            ...track,
            deptId: dept.id,
            catId: cat.id,
            domainId: '',
            trackId: track.id,
            _id: track.id,
            title: track.name
          });
        });
      }
    });
  });
  return list;
};

export const coursesData = getCoursesFlatList();
