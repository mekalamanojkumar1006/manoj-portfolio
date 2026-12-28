import { Project, SkillCategory, ExperienceItem, Certification, Service, SocialLinks } from '../types/portfolio';

export const PERSONAL_INFO = {
  name: "Mekala Manoj Kumar",
  monogram: "MK",
  roleTitles: [
    "Software Development Engineer Aspirant",
    "Full-Stack Developer",
    "Data Science & AI Enthusiast"
  ],
  tagline: "I like building practical software that actually solves everyday problems.",
  location: "Andhra Pradesh, India",
  education: {
    degree: "B.Tech in Computer Science & Engineering (Data Science)",
    institution: "Centurion University of Technology and Management",
    timeline: "2023 – 2027",
    cgpa: "8.5 / 10",
    status: "3rd Year Undergrad"
  },
  bio: "Hi, I'm Manoj! I'm a Computer Science student at CUTM passionate about writing clean code and exploring machine learning. Whether it's building full-stack web applications with React and Node, running exploratory analysis on real-world datasets, or training diagnostic CNN models, I love digging into tough problems and turning them into working products. I'm actively preparing for Software Development Engineer (SDE) roles where I can learn fast and contribute to meaningful projects."
};

export const SOCIAL_LINKS: SocialLinks = {
  email: "mekalamanojkumar6@gmail.com",
  phone: "+91 9177468591",
  github: "https://github.com/mekalamanojkumar1006",
  linkedin: "https://www.linkedin.com/in/manoj-kumar-mekala/",
  location: "Andhra Pradesh, India"
};

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    name: "Programming Languages",
    description: "Core algorithmic problem solving and versatile application development",
    skills: ["Python", "Java", "C++", "JavaScript", "Kotlin"],
    icon: "Code2"
  },
  {
    name: "Frontend Development",
    description: "Modern, responsive, user-centric web interfaces and interactive experiences",
    skills: ["HTML", "CSS", "React.js"],
    icon: "Layout"
  },
  {
    name: "Backend Development",
    description: "Robust server logic, RESTful architecture, and API integration",
    skills: ["Node.js", "Express.js", "REST APIs"],
    icon: "Server"
  },
  {
    name: "Databases",
    description: "Structured relational models and scalable NoSQL document stores",
    skills: ["MongoDB", "SQL"],
    icon: "Database"
  },
  {
    name: "Data Science & Analytics",
    description: "Mathematical computing, statistical analysis, and data exploration",
    skills: ["Pandas", "NumPy", "Exploratory Data Analysis", "R"],
    icon: "LineChart"
  },
  {
    name: "Core Computer Science",
    description: "Theoretical computing foundations and software engineering principles",
    skills: ["Data Structures and Algorithms", "OOP", "DBMS"],
    icon: "Cpu"
  },
  {
    name: "Tools & Developer Platforms",
    description: "Version control, API testing, IDEs, and notebook environments",
    skills: ["Git", "GitHub", "VS Code", "Postman", "Google Colab"],
    icon: "Wrench"
  }
];

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    id: "yuva-intern-2026",
    role: "Virtual R Data Analyst Intern",
    company: "YuvaIntern (associated with Henry Harvin Education)",
    period: "August 2026",
    type: "internship",
    description: [
      "Conducted statistical data exploration and hypothesis evaluations using R programming.",
      "Engineered data visualization pipelines and structured analytical reports on target datasets."
    ],
    tags: ["R Programming", "Statistical Analysis", "Data Visualization", "Virtual Internship"],
    certificateUrl: "https://lnkd.in/p/dGg-zUzp"
  },
  {
    id: "cognifyz-intern-2026",
    role: "Data Analysis Intern",
    company: "Cognifyz Technologies",
    period: "February 2026 – March 2026",
    type: "internship",
    description: [
      "Performed comprehensive Exploratory Data Analysis (EDA) on structured business datasets.",
      "Identified trends, distributions, and outliers using Python data science libraries (Pandas, NumPy).",
      "Created analytical charts and presented key data-driven findings for operational insights."
    ],
    tags: ["Python", "Pandas", "NumPy", "EDA", "Data Insights"],
    certificateUrl: "https://lnkd.in/p/dKYx_8Qz"
  },
  {
    id: "sih-hackathon",
    role: "Hackathon Participant",
    company: "Smart India Hackathon (SIH)",
    period: "National Level Innovation Competition",
    type: "hackathon",
    description: [
      "Collaborated in a multidisciplinary team to design and pitch tech-driven solutions for real-world governance and civic challenges.",
      "Architected project prototypes blending full-stack software and data intelligence under competitive deadlines."
    ],
    tags: ["Smart India Hackathon", "Team Collaboration", "Rapid Prototyping", "Problem Solving"]
  },
  {
    id: "cutm-education",
    role: "B.Tech in Computer Science and Engineering (Data Science)",
    company: "Centurion University of Technology and Management",
    period: "August 2023 – July 2027",
    type: "education",
    description: [
      "Current CGPA: 8.5 / 10 across foundational and advanced computer science coursework.",
      "Core focus on Data Structures, Object-Oriented Programming, Database Management Systems, Machine Learning, and Full-Stack Engineering."
    ],
    tags: ["CGPA 8.5/10", "Data Science", "Algorithms", "Software Engineering"]
  }
];

export const PROJECTS: Project[] = [
  {
    id: "civicsaarthi-ai",
    title: "CivicSaarthi AI",
    category: "AI & ML",
    description: "An AI-powered civic assistant platform designed to streamline citizen grievances and government scheme assistance through intelligent natural language processing.",
    techStack: ["Python", "AI / NLP", "React", "Node.js", "REST APIs"],
    githubUrl: "https://github.com/mekalamanojkumar1006/civicsaarthi-ai",
    liveUrl: "https://civicsaarthi-ai.onrender.com",
    featured: true
  },
  {
    id: "ai-travel-guide-nxtwave",
    title: "AI Travel Guide – NxtWave",
    category: "AI & ML",
    description: "Intelligent travel itinerary planner and recommendation engine delivering curated routes, destinations, and travel guidance tailored to user preferences.",
    techStack: ["React", "JavaScript", "AI Integration", "Tailwind CSS"],
    githubUrl: "https://github.com/mekalamanojkumar1006/AI_TRAVEL_GUIDE_NXTWAVE",
    featured: true
  },
  {
    id: "routecj-logistics",
    title: "RouteCJ – Logistics Tracker",
    category: "Data & Optimization",
    description: "Supply chain route optimization and real-time logistics tracking engine engineered to compute efficient delivery paths and track fleet statuses.",
    techStack: ["Python", "Optimization Algorithms", "React", "Node.js", "Express"],
    githubUrl: "https://github.com/mekalamanojkumar1006/Supply-Chain-Route-optimization-and-Real-Time-logistics-Tracker-ROUTECJ",
    videoUrl: "https://lnkd.in/p/drJMinfy",
    featured: true
  },
  {
    id: "quantum-annealing-drug-discovery",
    title: "Quantum Annealing Drug Discovery",
    category: "Data & Optimization",
    description: "Computational exploration of molecular docking and combinatorial optimization problems using simulated quantum annealing principles.",
    techStack: ["Python", "NumPy", "Quantum Computing Concepts", "Data Science"],
    githubUrl: "https://github.com/mekalamanojkumar1006/Quantum-Annealing-Drug-Discovery",
    liveUrl: "https://quantum-annealing-drug-discovery.onrender.com/",
    featured: true
  },
  {
    id: "payguard-razorpay",
    title: "PayGuard – Razorpay Integration",
    category: "Full-Stack & Web",
    description: "Secure fintech transaction module demonstrating end-to-end Razorpay payment gateway integration, webhook signature verification, and checkout flow.",
    techStack: ["Node.js", "Express.js", "Razorpay SDK", "JavaScript", "Security"],
    githubUrl: "https://github.com/mekalamanojkumar1006/payguard-razaropay-intentask",
    featured: true
  },
  {
    id: "novatask-ai",
    title: "NovaTask AI",
    category: "AI & ML",
    description: "Smart task prioritization and workflow automation platform powered by AI to enhance productivity through intelligent scheduling and suggestions.",
    techStack: ["React", "Node.js", "MongoDB", "AI APIs", "Tailwind CSS"],
    githubUrl: "https://github.com/mekalamanojkumar1006/NovaTask-Al-inten",
    featured: true
  },
  {
    id: "lumina-design-hub",
    title: "Lumina Design Hub",
    category: "Full-Stack & Web",
    description: "Interactive creative design showcase and UI component explorer built for modern frontend designers and web developers.",
    techStack: ["React.js", "Tailwind CSS", "JavaScript", "UI/UX Design"],
    githubUrl: "https://github.com/mekalamanojkumar1006/Lumina-Design-Hub"
  },
  {
    id: "pulmoai-diagnostics",
    title: "PulmoAI – Thoracic Diagnostics",
    category: "AI & ML",
    description: "AI-powered diagnostic assistance platform analyzing chest radiographic images to assist in identifying pulmonary and thoracic conditions.",
    techStack: ["Python", "Deep Learning", "Computer Vision", "Healthcare AI", "Flask"],
    githubUrl: "https://github.com/mekalamanojkumar1006/pulmoai---ai-powered-thoracic-diagnostics-platform",
    featured: true
  },
  {
    id: "skillbridge-ai",
    title: "SkillBridgeAI",
    category: "AI & ML",
    description: "Intelligent career and skill gap analysis system matching developer proficiencies with contemporary industry requirements and job roadmaps.",
    techStack: ["React", "Node.js", "AI Evaluation", "Express", "MongoDB"],
    githubUrl: "https://github.com/mekalamanojkumar1006/skillbridge-ai"
  },
  {
    id: "ai-pneumonia-detection",
    title: "AI-Powered Pneumonia Detection",
    category: "AI & ML",
    description: "Convolutional neural network model trained to classify pediatric and adult chest X-ray radiographs for automated pneumonia detection.",
    techStack: ["Python", "TensorFlow / PyTorch", "CNN", "OpenCV", "Data Science"],
    githubUrl: "https://github.com/mekalamanojkumar1006/AI-POWERED-PNEMONIA-DETECTION"
  },
  {
    id: "tailorher-application",
    title: "TailorHer Application",
    category: "Mobile & Apps",
    description: "Custom digital tailoring and apparel measurement management application catering to personalized tailoring business workflows.",
    techStack: ["Kotlin", "Android SDK", "Java", "SQLite / Firebase"],
    githubUrl: "https://github.com/mekalamanojkumar1006/-Tailorher-application"
  },
  {
    id: "college-navigation-cutm",
    title: "College Navigation System – CUTM",
    category: "Full-Stack & Web",
    description: "Campus map and indoor/outdoor building navigation guide for students, visitors, and faculty at Centurion University.",
    techStack: ["JavaScript", "HTML5", "CSS3", "Mapping APIs", "Campus GIS"],
    githubUrl: "https://github.com/mekalamanojkumar1006/college-navigation-system-cutm"
  },
  {
    id: "formflow",
    title: "FormFlow",
    category: "Full-Stack & Web",
    description: "Dynamic form builder and submission pipeline with real-time validation, flexible schema definitions, and intuitive data collection views.",
    techStack: ["React", "Node.js", "REST APIs", "CSS Modules"],
    githubUrl: "https://github.com/mekalamanojkumar1006/FormFlow"
  },
  {
    id: "retail-management-system",
    title: "Retail Management System",
    category: "Full-Stack & Web",
    description: "Point-of-sale inventory tracking, customer billing, and stock monitoring software designed for retail store operations.",
    techStack: ["Java", "SQL", "OOP", "DBMS", "Swing / Web UI"],
    githubUrl: "https://github.com/mekalamanojkumar1006/retail"
  },
  {
    id: "cosmic-escape",
    title: "Cosmic Escape",
    category: "Full-Stack & Web",
    description: "Arcade-style space exploration game featuring collision mechanics, score tracking, responsive controls, and visual effects.",
    techStack: ["JavaScript", "HTML5 Canvas", "CSS3", "Game Physics"],
    githubUrl: "https://github.com/mekalamanojkumar1006/cosmisescape"
  },
  {
    id: "r-data-analyst-repo",
    title: "R Data Analyst Internship Repository",
    category: "Data & Optimization",
    description: "Comprehensive repository containing R scripts, exploratory data analyses, statistical calculations, and visualization notebooks from internship projects.",
    techStack: ["R", "RStudio", "ggplot2", "Statistical Modeling"],
    githubUrl: "https://github.com/mekalamanojkumar1006?tab=repositories"
  },
  {
    id: "android-practice-projects",
    title: "Android Practice Projects",
    category: "Mobile & Apps",
    description: "Curated collection of native Android applications and components focusing on UI layouts, activities, lifecycle handling, and mobile architecture.",
    techStack: ["Kotlin", "Android Studio", "XML", "Material Design"],
    githubUrl: "https://github.com/mekalamanojkumar1006?tab=repositories"
  }
];

export const CERTIFICATIONS: Certification[] = [
  {
    id: "ibm-data-science",
    title: "IBM Data Science Specialization",
    issuer: "IBM",
    skillsLearned: ["Data Analysis", "Python", "SQL", "Data Visualization", "Machine Learning"]
  },
  {
    id: "claude-api-anthropic",
    title: "Building with the Claude API",
    issuer: "Anthropic",
    skillsLearned: ["LLM Integration", "Prompt Engineering", "Tool Use", "API Orchestration"]
  },
  {
    id: "google-cloud-security",
    title: "Trust and Security with Google Cloud",
    issuer: "Google Cloud",
    skillsLearned: ["Cloud Security", "Identity & Access Management", "Data Protection", "Compliance"]
  },
  {
    id: "gfg-python-dsa",
    title: "Python and Data Structures & Algorithms",
    issuer: "GeeksforGeeks",
    skillsLearned: ["Algorithms", "Data Structures", "Time Complexity", "Problem Solving"]
  },
  {
    id: "cisco-modern-ai",
    title: "Introduction to Modern AI",
    issuer: "Cisco Networking Academy",
    skillsLearned: ["Artificial Intelligence Foundations", "Neural Networks", "Ethics in AI"]
  },
  {
    id: "forage-cybersecurity",
    title: "Cybersecurity Analyst Job Simulation",
    issuer: "Forage",
    skillsLearned: ["Threat Analysis", "Security Monitoring", "Incident Response"]
  },
  {
    id: "forage-deloitte-cyber",
    title: "Deloitte Australia Cyber Job Simulation",
    issuer: "Deloitte / Forage",
    skillsLearned: ["Cyber Architecture", "Risk Assessment", "Client Security Advisory"]
  },
  {
    id: "ms-linkedin-genai",
    title: "Career Essentials in Generative AI",
    issuer: "Microsoft and LinkedIn",
    skillsLearned: ["Generative AI Models", "Ethical AI Use", "Workplace Productivity"]
  }
];

export const SERVICES: Service[] = [
  {
    id: "fullstack-dev",
    title: "Full-Stack Web Development",
    description: "Architecting end-to-end web applications combining dynamic React interfaces with robust Node.js and Express backend microservices.",
    deliverables: ["Responsive Single Page Apps", "RESTful API Integration", "Secure Authentication & Payments"],
    icon: "Layers"
  },
  {
    id: "frontend-dev",
    title: "Frontend Development",
    description: "Crafting modern, accessible, and high-performance user interfaces with clean styling, component reusability, and interactive 3D elements.",
    deliverables: ["Modern React.js Interfaces", "Tailwind CSS Theming", "Interactive Animations & 3D"],
    icon: "Monitor"
  },
  {
    id: "backend-dev",
    title: "Backend Development",
    description: "Building resilient server-side business logic, performant API endpoints, and scalable database schemas with structured validations.",
    deliverables: ["Node.js / Express Services", "MongoDB & SQL Schema Design", "API Documentation & Testing"],
    icon: "ServerCog"
  },
  {
    id: "ai-ml-solutions",
    title: "AI and Machine Learning Solutions",
    description: "Developing intelligent computational models, integrating LLM APIs, and building computer vision or diagnostic prototypes.",
    deliverables: ["Machine Learning Model Training", "LLM & OpenAI/Claude API Integrations", "Data Pipeline Automation"],
    icon: "BrainCircuit"
  },
  {
    id: "data-analytics",
    title: "Data Analysis and Visualization",
    description: "Transforming raw, unstructured business datasets into actionable executive insights through exploratory analysis and visual storytelling.",
    deliverables: ["Exploratory Data Analysis (EDA)", "Pandas & R Statistical Processing", "Interactive Visual Dashboards"],
    icon: "BarChart3"
  },
  {
    id: "database-design",
    title: "Database Design and Management",
    description: "Designing normalized relational schemas and document collections optimized for high query performance and data integrity.",
    deliverables: ["Relational SQL Schema Design", "NoSQL (MongoDB) Modeling", "Query Optimization & Security"],
    icon: "DatabaseBackup"
  }
];
