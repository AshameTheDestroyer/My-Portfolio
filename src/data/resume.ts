export const links = {
    github: "https://github.com/AshameTheDestroyer",
    linkedin: "https://www.linkedin.com/in/ashamethedestroyer/",
    email: "mailto:hashem.wannous@gmail.com",
    whatsapp: "https://wa.me/963947233978",
    maps: "https://www.google.com/maps/place/Damascus,+Syria/",
    resume: "/artifacts/hashem-wannous-resume.pdf",
    ministrySite: "https://moad.gov.sy/",
    bunat: "https://bunat.moad.gov.sy/",
    mathware: "https://github.com/AshameTheDestroyer/Engineers-Mathematical-Guide",
    skillSight: "https://github.com/AshameTheDestroyer/Skill-Sight",
    wellness: "https://github.com/AshameTheDestroyer/Wellness-Vet-Clinic",
    solitaire: "https://github.com/AshameTheDestroyer/Solitaire",
    chess: "https://github.com/AshameTheDestroyer/Chess",
    sudoku: "https://github.com/AshameTheDestroyer/Sudoku",
    mathwareSite: "https://ashamethedestroyer.github.io/Engineers-Mathematical-Guide/",
    wellnessSite: "https://wellness-vet-clinic.vercel.app/",
    solitaireSite: "https://ashamethedestroyer.github.io/Solitaire/",
    chessSite: "https://github.com/AshameTheDestroyer/Chess",
    sudokuSite: "https://github.com/AshameTheDestroyer/Sudoku",
    ministryLinkedin: "https://www.linkedin.com/company/moad-syria",
    subul: "https://www.linkedin.com/company/subul/",
    unifi: "https://www.linkedin.com/company/unifisolutions",
    damascusUniversity: "https://www.damascusuniversity.edu.sy/",
    svu: "https://www.svuonline.org/",
} as const;

export const navItems = [
    { id: "home", label: "Home" },
    { id: "projects", label: "Projects" },
    { id: "experience", label: "Experience" },
    { id: "about", label: "About" },
    { id: "skills", label: "Skills" },
    { id: "education", label: "Education" },
    { id: "certificates", label: "Certificates" },
    { id: "contact", label: "Contact" },
    { id: "brand", label: "Brand" },
] as const;

export const summary =
    "Dedicated Software Engineer specialized in Full-Stack Development using MERN Stack, with 3+ years of experience building scalable, responsive web applications using React.js, Next.js, Node.js, Express.js, and MongoDB. Proficient in TypeScript, Material-UI, and crafting clean, intuitive user interfaces. Committed to continuous learning and aiming to carve my name in tech.";

/** `cefr` fills the A1–C2 meter; a native language fills all of it. */
export const languages: { name: string; level: string; cefr?: "A1" | "A2" | "B1" | "B2" | "C1" | "C2" }[] = [
    { name: "Arabic", level: "Native" },
    { name: "English", level: "Proficient", cefr: "C2" },
    { name: "German", level: "Intermediate", cefr: "B1" },
];

export type ExperienceRole = {
    title: string;
    dates: string;
    /** First and last month, for the timeline. No `to` means the job is current. */
    from: string;
    to?: string;
    /** Name on the timeline. */
    label: string;
    /** File in public/images/experience: a square-ish picture with a transparent background. */
    image: string;
    imageAlt: string;
    bullets: string[];
};

export type ExperienceItem = {
    employer: string;
    employerHref?: string;
    place: string;
    roles: ExperienceRole[];
};

export const experience: ExperienceItem[] = [
    {
        employer: "Syrian Ministry of Administrative Development",
        employerHref: links.ministryLinkedin,
        place: "Damascus, Syria (On-Site)",
        roles: [
            {
                title: "Software Engineer Team Lead",
                dates: "Jun 2026 – Present",
                from: "2026-06",
                label: "Ministry (Team Lead)",
                image: "lead.webp",
                imageAlt: "Clay model of a task board on an easel, with a calendar, an open notebook and a pencil, two notes and a stack of folders",
                bullets: [
                    "Led and supervised junior developers, assigning and reviewing tasks on Jira and overseeing their execution.",
                    "Reviewed tens of merge requests on GitLab, providing feedback to maintain code quality and consistency.",
                    "Broke down complex technical problems into manageable components and tasks to guide the team's implementation approach.",
                    "Written documentations, arranged meetings, helped and mentored others in their tasks.",
                ],
            },
            {
                title: "Software Engineer",
                dates: "Dec 2025 – May 2026",
                from: "2025-12",
                to: "2026-05",
                label: "Ministry (Software Engineer)",
                image: "engineer.webp",
                imageAlt: "Clay model of a form with ticked checkboxes beside a bar chart, a second panel with a pointer clicking its button, a ruler and a lock shield",
                bullets: [
                    "Engineered responsive Front-End architectures using Next.js, React.js and TypeScript, with libraries such as Material-UI and Zod, focused on performance and cross-browser compatibility for government websites.",
                    "Developed the ministry's public-facing website with SEO best practices and CMS integration, and built an administrative dashboard with role-based access control and state management for internal operations.",
                    "Architected and led Full-Stack development of a dynamic form builder, including the dashboard-based creation flow and its Front-End rendering and submission handling.",
                    "Contributed to Back-End and Front-End development of a certification publication web app, delivered within a one-month timeline.",
                ],
            },
        ],
    },
    {
        employer: "Subul Impact Outsourcing",
        employerHref: links.subul,
        place: "The Hague, Netherlands (Remote)",
        roles: [
            {
                title: "AI Software Engineer (Internship)",
                dates: "Oct 2025 – Feb 2026",
                from: "2025-10",
                to: "2026-02",
                label: "Subul",
                image: "ai.webp",
                imageAlt: "Clay model of a network of nodes rising from a computer chip, fed by a document under a magnifying glass and a database, with a cloud above and a speech bubble",
                bullets: [
                    "Built AI-powered developer tools using LangChain, LangGraph and Retrieval-Augmented Generation (RAG) systems.",
                    "Developed a policy-aware code refactoring system that improves source code quality while complying with organization-specific governance rules.",
                    "Integrated vector databases such as ChromaDB and FAISS to enable semantic search and context-aware intelligence in AI workflows.",
                    "Applied cloud-agnostic design principles to build scalable AI pipelines, and managed deployment, testing and monitoring on Microsoft Azure using Docker.",
                ],
            },
        ],
    },
    {
        employer: "Unifi Solutions",
        employerHref: links.unifi,
        place: "Canada (Remote)",
        roles: [
            {
                title: "Front-End Developer",
                dates: "May 2024 – Oct 2025",
                from: "2024-05",
                to: "2025-10",
                label: "Unifi Solutions",
                image: "frontend.webp",
                imageAlt: "Clay model of interface parts: toggles, a slider, checkboxes, a button and a profile card",
                bullets: [
                    "Built 15+ reusable UI components with React.js, Next.js, TypeScript, Material-UI and Tailwind CSS for web, desktop and CMS projects, improving consistency and cutting UI development time by ~25%.",
                    "Collaborated with cross-functional teams in agile sprints to deliver 16+ features, using clear communication to reduce scope misunderstandings and rework.",
                    "Expanded into Back-End work through hands-on training, implementing 30+ RESTful APIs with Node.js, Express.js, MongoDB and Mongoose ODM for an internal tool.",
                    "Reviewed 6+ pull requests and fixed 20+ bugs, supporting code quality, maintainability and team standards.",
                ],
            },
        ],
    },
    {
        employer: "Freelance Programming",
        place: "Damascus, Syria (Remote)",
        roles: [
            {
                title: "Full-Stack Developer (Freelance)",
                dates: "Sep 2023 – Feb 2024",
                from: "2023-09",
                to: "2024-02",
                label: "Freelance",
                image: "freelance.webp",
                imageAlt: "Clay model of a toolbox with a wrench, a screwdriver and code brackets, beside a cactus, a steaming mug, a pencil and a sketchbook of cubes",
                bullets: [
                    "Built a Full-Stack web app with React.js, TypeScript, Node.js and Express.js, delivering a responsive interface that improved user task completion by an estimated 20–30% over the initial prototype.",
                    "Developed 10+ reusable UI components with Material-UI and SASS, reducing duplicate code and speeding up future feature work by ~25%.",
                    "Integrated the Front-End with RESTful APIs and managed state with Redux, using memoization to cut unnecessary re-renders and bring average interaction latency under 500ms.",
                    "Resolved 15+ bugs during testing, joined weekly agile standups, and kept a clean Git history with descriptive commits and 100% PR Reviews.",
                ],
            },
        ],
    },
];

export type ProjectItem = {
    name: string;
    /** Short name, set large beside the picture. */
    title: string;
    /** One sentence for the scroll scene. The full bullets open under "Details". */
    short: string;
    /** File in public/images/projects. Replace the file to swap the picture (5:3). */
    image: string;
    imageAlt: string;
    href: string;
    destination: string;
    /** Live version, shown as "Visit site" beside "View code". */
    site?: string;
    siteDestination?: string;
    stack?: string;
    bullets: string[];
    /** Shown in the details under its own "Notes" label. */
    note?: string;
    featured?: boolean;
    mathware?: boolean;
};

export const projects: ProjectItem[] = [
    {
        name: "Syrian Ministry of Administrative Development Official Website",
        title: "Ministry of Administrative Development",
        short: "The ministry's official website, with a private CMS dashboard and the form builder behind its recruitment portal.",
        image: "ministry.webp",
        imageAlt: "Clay model of a monitor showing an Arabic website, beside a civic building, a stack of papers, a checklist and a briefcase",
        href: links.ministrySite,
        destination: "moad.gov.sy",
        stack: "Next.js, Material-UI, Zod",
        featured: true,
        bullets: [
            "Built the official website of the Syrian Ministry of Administrative Development with Next.js, Material-UI, and Zod, presenting the ministry's vision, latest news, development projects, legislation, and government job opportunities across many different ministries.",
            "Built a React private CMS dashboard for the whole site, and a dynamic, well-thought form builder used in all job applications on the recruitment portal.",
            "Debugged and fixed real production issues on the fly for months, maintained shared packages across all repos, and reviewed and managed on the order of a hundred merge requests and a thousand commits.",
        ],
    },
    {
        name: "Bunat - Syrian Official Governmental Volunteering Platform",
        title: "Bunat",
        short: "Syria's official volunteering platform, connecting volunteers with government and institutional opportunities.",
        image: "bunat.webp",
        imageAlt: "Clay model of a laptop showing an Arabic website, with a volunteer vest, a potted plant, a phone with a heart and blocks topped with a heart",
        href: links.bunat,
        destination: "bunat.moad.gov.sy",
        stack: "Next.js, Material-UI, Zod, PWA",
        featured: true,
        bullets: [
            "Developed Bunat, the official national volunteering platform in Syria under the Ministry of Administrative Development, in Next.js with Material-UI and Zod, connecting volunteers with government and institutional opportunities.",
            "Delivered a React private CMS dashboard for the whole site, and debugged and fixed real production issues on the fly.",
            "Reviewed and managed on the order of a hundred merge requests and a thousand commits.",
        ],
    },
    {
        name: "Mathware – Engineers' Mathematical Guide",
        title: "Mathware",
        short: "A graduation project that helps engineering students master core mathematics, with an AI assistant and structured learning paths.",
        image: "mathware.webp",
        imageAlt: "Clay model of a laptop showing the Engineers' Mathematical Guide, with a waving pi character, a sigma, a cone, a cube, a graduation cap and an open book",
        href: links.mathware,
        destination: "github.com/AshameTheDestroyer/Engineers-Mathematical-Guide",
        site: links.mathwareSite,
        siteDestination: "ashamethedestroyer.github.io/Engineers-Mathematical-Guide",
        note: "The project wasn't finished and was discontinued until further notice. The plan remains to finish it one day.",
        stack: "MERN Stack, MathJax, OpenAI API, PWA",
        featured: true,
        mathware: true,
        bullets: [
            "Developed a Full-Stack educational platform as a graduation project at Damascus University to help engineering students master core mathematical concepts through interactive tools and structured learning paths, programming 50+ components, handling complex schemas via Zod, and APIs via React Query, rendering mathematical equations using MathJax, and serving as an installable PWA app.",
            "Built with 1400+ commits, using the MERN Stack (React.js, Node.js, Express.js, MongoDB) and enhanced with AI Integration (e.g., OpenAI API) for an AI assistant to help students engage more.",
            "Selected to participate in the FMEE Exhibition to showcase the graduation project.",
        ],
    },
    {
        name: "Skill Sight (AI-Powered Hiring Assessment Platform)",
        title: "Skill Sight",
        short: "A hiring platform where HR teams build assessments and an AI service helps score the candidates.",
        image: "skill-sight.webp",
        imageAlt: "Clay model of a monitor showing a list of active jobs, with three rated candidate cards, a magnifying glass, a clipboard and a small robot",
        href: links.skillSight,
        destination: "github.com/AshameTheDestroyer/Skill-Sight",
        note: "The project's hosting plan has expired, so it cannot be viewed live as of now, unless downloaded locally.",
        stack: "Python, FastAPI, React.js, TypeScript",
        featured: true,
        bullets: [
            "Built a Full-Stack hiring platform where HR users post jobs and create assessments with rich question types, and candidates apply and track their progress, with role-based authentication and an admin dashboard with overview charts and pagination.",
            "Integrated AI-Assisted scoring and rationalization of candidate assessments through a dedicated AI service layer.",
            "Developed with Python, FastAPI, Pydantic, SQLAlchemy and Alembic on the Back-End, and React.js, TypeScript, Vite, React Router, TailwindCSS, Axios and React Query on the Front-End, with Pytest tests and pre-commit tooling.",
        ],
    },
    {
        name: "Wellness Vet Clinic",
        title: "Wellness Vet Clinic",
        short: "Core modules of a veterinary clinic management website, including appointment scheduling.",
        image: "wellness.webp",
        imageAlt: "Clay model of a laptop showing the Wellness Veterinary Clinic website, with a puppy, a calendar, a paw print, a bone and a green cross",
        href: links.wellness,
        destination: "github.com/AshameTheDestroyer/Wellness-Vet-Clinic",
        site: links.wellnessSite,
        siteDestination: "wellness-vet-clinic.vercel.app",
        note: "A demo of my very first project for a company ever; this is the only part of it that I can publish.",
        stack: "React.js, TypeScript, SASS/SCSS",
        bullets: [
            "Designed and created core modules of a veterinary clinic management system website, including appointment scheduling, user interfaces, and pagination. Built for a company to support their platform goals, using React.js, TypeScript, and SASS/SCSS and other technologies.",
        ],
    },
    {
        name: "Solitaire",
        title: "Solitaire",
        short: "A complete Solitaire game, later ported from the web to the desktop with Electron.js.",
        image: "solitaire.webp",
        imageAlt: "Clay model of a monitor showing the Solitaire game, with a fan of playing cards, a stack of tiles and a golden box",
        href: links.solitaire,
        destination: "github.com/AshameTheDestroyer/Solitaire",
        site: links.solitaireSite,
        siteDestination: "ashamethedestroyer.github.io/Solitaire",
        stack: "React.js, TypeScript, SCSS, Electron.js",
        bullets: [
            "Engineered a fully functional Solitaire game with complex game logic, later ported from web to desktop using Electron.js for cross-platform compatibility. Applied key software design patterns (e.g., State, Observer) to manage game flow and UI updates.",
        ],
    },
    {
        name: "Chess",
        title: "Chess",
        short: "A fully playable Chess game with custom themes, rule toggles and move hints.",
        image: "chess.webp",
        imageAlt: "Clay model of a laptop showing the Chess game, with a golden king, a knight, two pawns, a rook and a paint palette",
        href: links.chess,
        destination: "github.com/AshameTheDestroyer/Chess",
        site: links.chessSite,
        siteDestination: "github.com/AshameTheDestroyer/Chess",
        stack: "React.js, TypeScript, Redux Toolkit, SCSS",
        bullets: [
            "Coded a fully playable Chess game in React.js with extensive customization options, including board and piece themes, gameplay-rule toggles, and move hints. Implemented game logic using Functional Programming (FP), with efficient state management using Redux Toolkit.",
        ],
    },
    {
        name: "Sudoku",
        title: "Sudoku",
        short: "A Sudoku game with puzzle generation, hints and a backtracking solver, in plain JavaScript.",
        image: "sudoku.webp",
        imageAlt: "Clay model of a laptop showing the Sudoku game, with numbered tiles, one of them golden, a stopwatch, a pencil and a light bulb",
        href: links.sudoku,
        destination: "github.com/AshameTheDestroyer/Sudoku",
        site: links.sudokuSite,
        siteDestination: "github.com/AshameTheDestroyer/Sudoku",
        stack: "HTML, CSS, JavaScript",
        bullets: [
            "Built a responsive Sudoku game in vanilla HTML, CSS, and JavaScript with puzzle generation, input validation, hint system, and a backtracking solver, featuring a clean UI and demonstrating strong algorithmic problem-solving (recursive backtracking, constraint propagation).",
        ],
    },
];

export const education = [
    {
        degree: "Bachelor of Engineering (BE) in Information Technology Engineering (ITE)",
        school: "Syrian Virtual University (SVU)",
        schoolHref: links.svu,
        destination: "svuonline.org",
        place: "Damascus, Syria",
        dates: "Apr 2022 – Present",
    },
    {
        degree: "Bachelor of Applied Science (BASc) in Computer Science (CS)",
        school: "Damascus University",
        schoolHref: links.damascusUniversity,
        destination: "damascusuniversity.edu.sy",
        place: "Damascus, Syria",
        dates: "Sep 2021 – Sep 2025",
        detail: "Grade: 86.47% (3.45 GPA)",
    },
];

/** Each skill shows its icon from public/images/skills, named by `skillIcon`. */
export const skillGroups: { name: string; items: string[] }[] = [
    {
        name: "Core",
        items: ["React.js", "Node.js", "TypeScript", "Next.js", "Express.js", "MongoDB", "REST APIs", "Data Structures", "Algorithms", "Object-Oriented Programming (OOP)", "Docker", "Git", "Agile"],
    },
    {
        name: "Languages",
        items: ["JavaScript", "TypeScript", "Python", "SQL", "HTML5", "CSS3", "C#", "C++"],
    },
    {
        name: "Front-End",
        items: ["React.js", "Next.js", "Material-UI", "Tailwind CSS", "Shadcn", "SASS/SCSS", "Bootstrap", "Styled Components", "React Router", "Responsive Web Design", "Progressive Web Apps (PWA)"],
    },
    {
        name: "Back-End",
        items: ["Node.js", "Express.js", "MongoDB", "Mongoose ODM", "RESTful APIs", "JSON Web Token (JWT)", "Authentication", "SQL", "NoSQL"],
    },
    {
        name: "State, Forms and Validation",
        items: ["Redux", "Redux Toolkit", "Zustand", "React Query", "TanStack Query", "React Hook Form", "Zod"],
    },
    {
        name: "DevOps and Cloud",
        items: ["Docker", "Microsoft Azure", "CI/CD", "Git", "GitHub", "GitLab", "Bitbucket", "Webpack", "Vite"],
    },
    {
        name: "AI Engineering",
        items: ["LangChain", "LangGraph", "Retrieval-Augmented Generation (RAG)", "ChromaDB", "FAISS", "OpenAI API", "Semantic Search"],
    },
    {
        name: "Engineering Practices",
        items: ["Testing", "Jest", "Functional Programming (FP)", "Design Patterns", "SOLID Principles", "Code Review"],
    },
    {
        name: "Leadership and Collaboration",
        items: ["Agile Methodologies", "Jira", "Task Prioritization", "Mentoring", "Cross-Functional Collaboration", "Communication", "Problem-Solving"],
    },
    {
        name: "Familiar with",
        items: ["React Native", "Electron.js"],
    },
];

export type Certificate = {
    title: string;
    /** Who awarded it. Its icon comes from `issuerIcons`. */
    issuer: string;
    /** Where it was earned, when that is not the issuer itself, e.g. Coursera. */
    platform?: string;
    /** Day it was awarded, as YYYY-MM-DD. */
    date: string;
    /** The certificate as a PDF: a file in public/certificates ("certificates/name.pdf") or a full URL. Empty hides the link. */
    pdf: string;
    /** The issuer's page that verifies it. Empty or left out hides the link. */
    verifyUrl?: string;
    /** Shown on top; the rest sit behind "Show more". */
    featured?: boolean;
};

/** Icon file in public/images/issuers for each issuer and platform. */
export const issuerIcons: Record<string, string> = {
    Babbel: "babbel",
    Coursera: "coursera",
    Credly: "credly",
    "Damascus University": "damascus-university",
    "DeepLearning.AI": "deeplearning-ai",
    "EF SET": "efset",
    "FMEE Exhibition": "fmee",
    Google: "google",
    "Hong Kong University of Science & Technology": "hkust",
    "Humans in the Loop Foundation": "humans-in-the-loop",
    ICPC: "icpc",
    LinkedIn: "linkedin",
    Meta: "meta",
    "Mueller Tec": "mueller-tec",
    "Subul Impact Outsourcing": "subul",
};

/** Newest first. */
export const certificates: Certificate[] = [
    { title: "Google Project Management Specialization", issuer: "Google", platform: "Coursera", date: "2026-08-13", pdf: "certificates/google-project-management-specialization.pdf", verifyUrl: "https://coursera.org/verify/professional-cert/FSSHESOW69N8", featured: true },
    { title: "Accelerate Your Job Search with AI", issuer: "Google", platform: "Coursera", date: "2026-08-13", pdf: "certificates/accelerate-your-job-search-with-ai.pdf", verifyUrl: "https://coursera.org/verify/M5KGZ05JECZV" },
    { title: "Capstone - Applying Project Management in the Real World", issuer: "Google", platform: "Coursera", date: "2026-08-13", pdf: "certificates/capstone-applying-project-management-in-the-real-world.pdf", verifyUrl: "https://coursera.org/verify/00D4S6JNBDL2" },
    { title: "Agile Project Management", issuer: "Google", platform: "Coursera", date: "2026-08-13", pdf: "certificates/agile-project-management.pdf", verifyUrl: "https://coursera.org/verify/GHHNAZZYJIXH" },
    { title: "Applied Faculty Certificate", issuer: "Damascus University", date: "2026-08-12", pdf: "certificates/applied-faculty-certificate.pdf", verifyUrl: "http://www.damascusuniversity.edu.sy/Auth?Qr=1d48-df33-9a12-cccc9409-3a1ea990a219", featured: true },
    { title: "Project Execution - Running the Project", issuer: "Google", platform: "Coursera", date: "2026-08-11", pdf: "", verifyUrl: "https://coursera.org/verify/FZ6HY9H3C7HW" },
    { title: "Project Planning - Putting It All Together", issuer: "Google", platform: "Coursera", date: "2026-08-09", pdf: "certificates/project-planning-putting-it-all-together.pdf", verifyUrl: "https://coursera.org/verify/SBHGLNDNX9JQ" },
    { title: "Project Initiation - Starting a Successful Project", issuer: "Google", platform: "Coursera", date: "2026-08-09", pdf: "certificates/project-initiation-starting-a-successful-project.pdf", verifyUrl: "https://coursera.org/verify/IRB7ECVKG1H5" },
    { title: "Foundations of Project Management", issuer: "Google", platform: "Coursera", date: "2026-08-06", pdf: "certificates/foundations-of-project-management.pdf", verifyUrl: "https://coursera.org/verify/0325XQC85GC2" },
    { title: "Deep Learning Specialization", issuer: "DeepLearning.AI", platform: "Coursera", date: "2026-04-27", pdf: "certificates/deep-learning-specialization.pdf", verifyUrl: "https://coursera.org/verify/specialization/Q15U7HCW8VLJ", featured: true },
    { title: "Sequence Models", issuer: "DeepLearning.AI", platform: "Coursera", date: "2026-04-27", pdf: "certificates/sequence-models.pdf", verifyUrl: "https://coursera.org/verify/3QXV5MU3UG6O" },
    { title: "Deep Learning Specialization Badge", issuer: "DeepLearning.AI", platform: "Credly", date: "2026-03-17", pdf: "certificates/deep-learning-specialization-badge.pdf", verifyUrl: "https://www.credly.com/badges/5b898e54-d5ed-4a55-a88d-c79e5521c651/public_url" },
    { title: "AI Innovator Pathway", issuer: "Subul Impact Outsourcing", date: "2026-02-16", pdf: "certificates/ai-innovator-pathway.pdf", verifyUrl: "" },
    { title: "German B2 - Upper Intermediate", issuer: "Babbel", date: "2026-02-15", pdf: "certificates/german-b2-upper-intermediate.pdf", verifyUrl: "", featured: true },
    { title: "AI Innovator Pathway - Career Counseling Program", issuer: "Humans in the Loop Foundation", date: "2026-02-08", pdf: "certificates/ai-innovator-pathway-career-counseling-program.pdf", verifyUrl: "" },
    { title: "Convolutional Neural Networks", issuer: "DeepLearning.AI", platform: "Coursera", date: "2026-01-30", pdf: "certificates/convolutional-neural-networks.pdf", verifyUrl: "https://coursera.org/verify/1F8PQ65M14X8" },
    { title: "German B1 - Intermediate", issuer: "Babbel", date: "2026-01-15", pdf: "certificates/german-b1-intermediate.pdf", verifyUrl: "" },
    { title: "Advanced Techniques for Product Management", issuer: "Mueller Tec", date: "2026-01-05", pdf: "certificates/advanced-techniques-for-product-management.pdf", verifyUrl: "" },
    { title: "Damascus University Graduation Shield", issuer: "Damascus University", date: "2025-12-28", pdf: "certificates/damascus-university-graduation-shield.pdf", verifyUrl: "" },
    { title: "Damascus University Graduation Appreciation", issuer: "Damascus University", date: "2025-12-28", pdf: "certificates/damascus-university-graduation-appreciation.pdf", verifyUrl: "" },
    { title: "German A2.2 - Beginner II", issuer: "Babbel", date: "2025-12-27", pdf: "certificates/german-a2-2-beginner-ii.pdf", verifyUrl: "" },
    { title: "German A2.1 - Beginner I", issuer: "Babbel", date: "2025-12-19", pdf: "certificates/german-a2-1-beginner-i.pdf", verifyUrl: "" },
    { title: "LinkedIn Premium Quick Tips", issuer: "LinkedIn", date: "2025-12-16", pdf: "certificates/linkedin-premium-quick-tips.pdf", verifyUrl: "https://www.linkedin.com/learning/certificates/ac0b283b58fdfb8153d1599662e8c92068193abc9184b6dbf366ca1c9a189c23?trk=share_certificate" },
    { title: "German A1.2 - Newcomer II", issuer: "Babbel", date: "2025-11-29", pdf: "certificates/german-a1-2-newcomer-ii.pdf", verifyUrl: "" },
    { title: "Structuring Machine Learning Projects", issuer: "DeepLearning.AI", platform: "Coursera", date: "2025-11-22", pdf: "certificates/structuring-machine-learning-projects.pdf", verifyUrl: "https://coursera.org/verify/WYUD0MURW436" },
    { title: "German A1.1 - Newcomer I", issuer: "Babbel", date: "2025-11-16", pdf: "certificates/german-a1-1-newcomer-i.pdf", verifyUrl: "" },
    { title: "FMEE Exhibition", issuer: "FMEE Exhibition", date: "2025-11-12", pdf: "certificates/fmee-exhibition.pdf", verifyUrl: "" },
    { title: "Improving Deep Neural Networks: Hyperparameter Tuning, Regularization & Optimization", issuer: "DeepLearning.AI", platform: "Coursera", date: "2025-08-15", pdf: "certificates/improving-deep-neural-networks-hyperparameter-tuning-regularization-optimization.pdf", verifyUrl: "https://coursera.org/verify/KNI8JIA56902" },
    { title: "The 2025 ICPC Damascus University Qualification Collegiate Programming Contest", issuer: "ICPC", date: "2025-07-11", pdf: "certificates/the-2025-icpc-damascus-university-qualification-collegiate-programming-contest.pdf", verifyUrl: "https://icpc.global/private/teams/1074494", featured: true },
    { title: "Neural Networks & Deep Learning", issuer: "DeepLearning.AI", platform: "Coursera", date: "2025-05-17", pdf: "certificates/neural-networks-deep-learning.pdf", verifyUrl: "https://coursera.org/verify/X4YFJN23ZC7M" },
    { title: "Machine Learning Specialization", issuer: "DeepLearning.AI", platform: "Coursera", date: "2025-03-15", pdf: "certificates/machine-learning-specialization.pdf", verifyUrl: "https://coursera.org/verify/specialization/E2G8VDQYMPY7", featured: true },
    { title: "Unsupervised Learning, Recommenders & Reinforcement Learning", issuer: "DeepLearning.AI", platform: "Coursera", date: "2025-03-15", pdf: "certificates/unsupervised-learning-recommenders-reinforcement-learning.pdf", verifyUrl: "https://coursera.org/verify/FYD2NTRJS4LP" },
    { title: "Advanced Learning Algorithms", issuer: "DeepLearning.AI", platform: "Coursera", date: "2025-02-22", pdf: "certificates/advanced-learning-algorithms.pdf", verifyUrl: "https://coursera.org/verify/7BA2X5H62IRW" },
    { title: "Supervised Machine Learning - Regression & Classification", issuer: "DeepLearning.AI", platform: "Coursera", date: "2025-01-26", pdf: "certificates/supervised-machine-learning-regression-classification.pdf", verifyUrl: "https://coursera.org/verify/TCCVTV13KJKK" },
    { title: "English C2 Proficiency", issuer: "EF SET", date: "2024-10-30", pdf: "certificates/english-c2-proficiency.pdf", verifyUrl: "https://cert.efset.org/en/yb3mKW", featured: true },
    { title: "Mathematics for Machine Learning & Data Science", issuer: "DeepLearning.AI", platform: "Coursera", date: "2024-10-25", pdf: "certificates/mathematics-for-machine-learning-data-science.pdf", verifyUrl: "https://coursera.org/verify/specialization/KPMQ32RT177G", featured: true },
    { title: "Probability & Statistics for Machine Learning & Data Science", issuer: "DeepLearning.AI", platform: "Coursera", date: "2024-10-25", pdf: "certificates/probability-statistics-for-machine-learning-data-science.pdf", verifyUrl: "https://coursera.org/verify/8AG2JX5JXNSW" },
    { title: "Calculus for Machine Learning & Data Science", issuer: "DeepLearning.AI", platform: "Coursera", date: "2024-09-08", pdf: "certificates/calculus-for-machine-learning-data-science.pdf", verifyUrl: "https://coursera.org/verify/PSMV0KD3LI5V" },
    { title: "Linear Algebra for Machine Learning & Data Science", issuer: "DeepLearning.AI", platform: "Coursera", date: "2024-08-06", pdf: "certificates/linear-algebra-for-machine-learning-data-science.pdf", verifyUrl: "https://coursera.org/verify/G9MPQBOV51FB" },
    { title: "The 2024 ICPC Damascus University Collegiate Programming Contest", issuer: "ICPC", date: "2024-06-11", pdf: "certificates/the-2024-icpc-damascus-university-collegiate-programming-contest.pdf", verifyUrl: "https://icpc.global/private/teams/991880" },
    { title: "The 2024 ICPC Damascus University Qualification Collegiate Programming Contest", issuer: "ICPC", date: "2024-06-08", pdf: "certificates/the-2024-icpc-damascus-university-qualification-collegiate-programming-contest.pdf", verifyUrl: "https://icpc.global/private/teams/988319" },
    { title: "Front-End Developer Badge", issuer: "Meta", platform: "Coursera", date: "2024-04-23", pdf: "certificates/front-end-developer-badge.pdf", verifyUrl: "https://www.credly.com/go/Q06W5GUs", featured: true },
    { title: "Coding Interview Preparation", issuer: "Meta", platform: "Coursera", date: "2024-04-22", pdf: "certificates/coding-interview-preparation.pdf", verifyUrl: "https://coursera.org/verify/6P79DFGW97MM" },
    { title: "Front-End Developer Capstone", issuer: "Meta", platform: "Coursera", date: "2024-04-18", pdf: "certificates/front-end-developer-capstone.pdf", verifyUrl: "https://coursera.org/verify/NQSB5BEQNSXK" },
    { title: "Principles of UX-UI Design", issuer: "Meta", platform: "Coursera", date: "2024-04-06", pdf: "certificates/principles-of-ux-ui-design.pdf", verifyUrl: "https://coursera.org/verify/NX532FBAE4D7" },
    { title: "HTML & CSS in Depth", issuer: "Meta", platform: "Coursera", date: "2024-03-24", pdf: "certificates/html-css-in-depth.pdf", verifyUrl: "https://coursera.org/verify/5YE4F4T28UNJ" },
    { title: "Programming with JavaScript", issuer: "Meta", platform: "Coursera", date: "2024-02-27", pdf: "certificates/programming-with-javascript.pdf", verifyUrl: "https://coursera.org/verify/QBV8C3CFXWQ7" },
    { title: "Matrix Algebra for Engineers", issuer: "Hong Kong University of Science & Technology", platform: "Coursera", date: "2024-02-22", pdf: "certificates/matrix-algebra-for-engineers.pdf", verifyUrl: "https://coursera.org/verify/TPVWM6AY8UB3" },
    { title: "Introduction to Front-End Development", issuer: "Meta", platform: "Coursera", date: "2024-02-07", pdf: "certificates/introduction-to-front-end-development.pdf", verifyUrl: "https://coursera.org/verify/4TJPLXXM3FAV" },
    { title: "Version Control", issuer: "Meta", platform: "Coursera", date: "2023-11-21", pdf: "certificates/version-control.pdf", verifyUrl: "https://coursera.org/verify/XPP4XQMQK2DH" },
    { title: "Advanced React", issuer: "Meta", platform: "Coursera", date: "2023-11-03", pdf: "certificates/advanced-react.pdf", verifyUrl: "https://coursera.org/verify/8BWDVA3NEM9D" },
    { title: "React Basics", issuer: "Meta", platform: "Coursera", date: "2023-10-26", pdf: "certificates/react-basics.pdf", verifyUrl: "https://coursera.org/verify/Q8ZKNXSHGMY4" },
];
