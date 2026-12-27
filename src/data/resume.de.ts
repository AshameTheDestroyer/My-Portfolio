import type { ResumeText } from "../i18n/content";

export const de: ResumeText = {
    summary: [
        "Engagierter Softwareingenieur mit Schwerpunkt Full-Stack-Entwicklung mit dem MERN Stack und über 3 Jahren Erfahrung in der Entwicklung skalierbarer, responsiver Webanwendungen mit React.js, Next.js, Node.js, Express.js und MongoDB. Versiert in TypeScript, Material-UI und in der Gestaltung klarer, intuitiver Benutzeroberflächen. Dem kontinuierlichen Lernen verpflichtet und mit dem Ziel, meinen Namen in die Tech-Welt zu ",
        "meißeln",
        ".",
    ],
    languages: [
        { name: "Arabisch", level: "Muttersprache" },
        { name: "Englisch", level: "Sehr gute Kenntnisse" },
        { name: "Deutsch", level: "Mittelstufe" },
    ],
    employers: {
        "Syrian Ministry of Administrative Development": {
            employer: "Syrisches Ministerium für Verwaltungsentwicklung",
            place: "Damaskus, Syrien (vor Ort)",
        },
        "Subul Impact Outsourcing": { place: "Den Haag, Niederlande (remote)" },
        "Unifi Solutions": { place: "Kanada (remote)" },
        "Freelance Programming": { employer: "Freiberufliche Programmierung", place: "Damaskus, Syrien (remote)" },
    },
    roles: {
        "lead.webp": {
            title: "Software\u00ADingenieur und Teamleiter",
            label: "Ministerium (Teamleitung)",
            imageAlt:
                "Tonmodell einer Aufgabentafel auf einer Staffelei, mit Kalender, aufgeschlagenem Notizbuch und Bleistift, zwei Notizen und einem Stapel Ordner",
            bullets: [
                "Leitete und betreute Junior-Entwickler, verteilte und prüfte Aufgaben in Jira und überwachte deren Umsetzung.",
                "Prüfte Dutzende Merge Requests auf GitLab und gab Feedback, um Codequalität und Konsistenz zu sichern.",
                "Zerlegte komplexe technische Probleme in überschaubare Komponenten und Aufgaben, um den Umsetzungsansatz des Teams zu steuern.",
                "Verfasste Dokumentationen, organisierte Meetings und half und betreute andere bei ihren Aufgaben.",
            ],
        },
        "engineer.webp": {
            title: "Software\u00ADingenieur",
            label: "Ministerium (Software\u00ADingenieur)",
            imageAlt:
                "Tonmodell eines Formulars mit angehakten Kästchen neben einem Balkendiagramm, ein zweites Feld, auf dessen Schaltfläche ein Mauszeiger klickt, ein Lineal und ein Schild mit Schloss",
            bullets: [
                "Entwickelte responsive Frontend-Architekturen mit Next.js, React.js und TypeScript sowie Bibliotheken wie Material-UI und Zod, mit Fokus auf Performance und browserübergreifende Kompatibilität für Regierungswebsites.",
                "Entwickelte die öffentliche Website des Ministeriums nach SEO-Best-Practices mit CMS-Anbindung und baute ein Admin-Dashboard mit rollenbasierter Zugriffskontrolle und State-Management für interne Abläufe.",
                "Konzipierte und leitete die Full-Stack-Entwicklung eines dynamischen Formular-Builders, einschließlich der Erstellung im Dashboard sowie der Darstellung und Verarbeitung der Einreichungen im Frontend.",
                "Wirkte an der Backend- und Frontend-Entwicklung einer Web-App zur Veröffentlichung von Zertifikaten mit, die innerhalb eines Monats ausgeliefert wurde.",
            ],
        },
        "ai.webp": {
            title: "KI-Software\u00ADingenieur (Praktikum)",
            label: "Subul",
            imageAlt:
                "Tonmodell eines Netzwerks aus Knoten, das aus einem Computerchip aufsteigt, gespeist von einem Dokument unter einer Lupe und einer Datenbank, mit einer Wolke darüber und einer Sprechblase",
            bullets: [
                "Entwickelte KI-gestützte Entwicklerwerkzeuge mit LangChain, LangGraph und Retrieval-Augmented-Generation-Systemen (RAG).",
                "Entwickelte ein richtlinienbewusstes System zum Refactoring von Code, das die Qualität des Quellcodes verbessert und dabei organisationsspezifische Governance-Regeln einhält.",
                "Integrierte Vektordatenbanken wie ChromaDB und FAISS, um semantische Suche und kontextbewusste Intelligenz in KI-Workflows zu ermöglichen.",
                "Wandte Cloud-agnostische Designprinzipien an, um skalierbare KI-Pipelines zu bauen, und verantwortete Deployment, Tests und Monitoring auf Microsoft Azure mit Docker.",
            ],
        },
        "frontend.webp": {
            title: "Frontend-Entwickler",
            label: "Unifi Solutions",
            imageAlt: "Tonmodell von Oberflächenelementen: Schalter, ein Schieberegler, Kontrollkästchen, eine Schaltfläche und eine Profilkarte",
            bullets: [
                "Entwickelte über 15 wiederverwendbare UI-Komponenten mit React.js, Next.js, TypeScript, Material-UI und Tailwind CSS für Web-, Desktop- und CMS-Projekte, verbesserte so die Konsistenz und verkürzte die UI-Entwicklungszeit um ca. 25 %.",
                "Arbeitete in agilen Sprints mit funktionsübergreifenden Teams zusammen, lieferte über 16 Features und verringerte durch klare Kommunikation Missverständnisse beim Umfang und Nacharbeit.",
                "Erweiterte meine Arbeit durch praxisnahes Training auf das Backend und implementierte über 30 RESTful APIs mit Node.js, Express.js, MongoDB und Mongoose ODM für ein internes Tool.",
                "Prüfte über 6 Pull Requests und behob über 20 Bugs zur Unterstützung von Codequalität, Wartbarkeit und Teamstandards.",
            ],
        },
        "freelance.webp": {
            title: "Full-Stack-Entwickler (freiberuflich)",
            label: "Freiberuflich",
            imageAlt:
                "Tonmodell eines Werkzeugkastens mit Schraubenschlüssel, Schraubendreher und Code-Klammern, neben einem Kaktus, einer dampfenden Tasse, einem Bleistift und einem Skizzenbuch mit Würfeln",
            bullets: [
                "Entwickelte eine Full-Stack-Web-App mit React.js, TypeScript, Node.js und Express.js mit einer responsiven Oberfläche, die die Aufgabenerledigung der Nutzer gegenüber dem ersten Prototyp schätzungsweise um 20–30 % verbesserte.",
                "Entwickelte über 10 wiederverwendbare UI-Komponenten mit Material-UI und SASS, verringerte doppelten Code und beschleunigte die weitere Feature-Entwicklung um ca. 25 %.",
                "Verband das Frontend mit RESTful APIs und verwaltete den State mit Redux; Memoization verringerte unnötige Re-Renders und brachte die durchschnittliche Interaktionslatenz unter 500 ms.",
                "Behob über 15 Bugs während der Tests, nahm an wöchentlichen agilen Stand-ups teil und hielt eine saubere Git-Historie mit aussagekräftigen Commits und 100 % PR-Reviews.",
            ],
        },
    },
    projects: {
        "ministry.webp": {
            name: "Offizielle Website des syrischen Ministeriums für Verwaltungsentwicklung",
            title: "Ministerium für Verwaltungs\u00ADentwicklung",
            indexLabel: "Ministerium",
            short: "Die offizielle Website des Ministeriums, mit privatem CMS-Dashboard und dem Formular-Builder hinter seinem Rekrutierungsportal.",
            imageAlt:
                "Tonmodell eines Monitors mit einer arabischen Website, neben einem Behördengebäude, einem Papierstapel, einer Checkliste und einer Aktentasche",
            bullets: [
                "Entwickelte die offizielle Website des syrischen Ministeriums für Verwaltungsentwicklung mit Next.js, Material-UI und Zod. Sie präsentiert die Vision des Ministeriums, aktuelle Nachrichten, Entwicklungsprojekte, Gesetzgebung und staatliche Stellenangebote vieler verschiedener Ministerien.",
                "Entwickelte ein privates CMS-Dashboard in React für die gesamte Website sowie einen dynamischen, durchdachten Formular-Builder, der für alle Bewerbungen im Rekrutierungsportal genutzt wird.",
                "Analysierte und behob monatelang reale Produktionsprobleme im laufenden Betrieb, pflegte gemeinsam genutzte Pakete über alle Repositories hinweg und prüfte und verwaltete rund hundert Merge Requests und tausend Commits.",
            ],
        },
        "bunat.webp": {
            name: "Bunat – offizielle staatliche Freiwilligenplattform Syriens",
            title: "Bunat",
            short: "Syriens offizielle Freiwilligenplattform, die Freiwillige mit Angeboten von Regierung und Institutionen verbindet.",
            imageAlt:
                "Tonmodell eines Laptops mit einer arabischen Website, mit einer Freiwilligenweste, einer Topfpflanze, einem Handy mit Herz und Bausteinen mit einem Herz darauf",
            bullets: [
                "Entwickelte Bunat, die offizielle nationale Freiwilligenplattform Syriens unter dem Ministerium für Verwaltungsentwicklung, in Next.js mit Material-UI und Zod. Sie verbindet Freiwillige mit Angeboten von Regierung und Institutionen.",
                "Lieferte ein privates CMS-Dashboard in React für die gesamte Website und analysierte und behob reale Produktionsprobleme im laufenden Betrieb.",
                "Prüfte und verwaltete rund hundert Merge Requests und tausend Commits.",
            ],
        },
        "mathware.webp": {
            name: "Mathware – Engineers' Mathematical Guide",
            title: "Mathware",
            short: "Ein Abschlussprojekt, das Ingenieurstudierenden hilft, grundlegende Mathematik zu meistern, mit KI-Assistent und strukturierten Lernpfaden.",
            imageAlt:
                "Tonmodell eines Laptops mit dem Engineers' Mathematical Guide, mit einem grünen Pi-Symbol, einem Sigma, einem Kegel, einem Würfel, einem Absolventenhut und einem aufgeschlagenen Buch",
            note: "Das Projekt wurde nicht fertiggestellt und bis auf Weiteres eingestellt. Der Plan bleibt, es eines Tages fertigzustellen.",
            bullets: [
                "Entwickelte als Abschlussprojekt an der Universität Damaskus eine Full-Stack-Lernplattform, die Ingenieurstudierenden mit interaktiven Werkzeugen und strukturierten Lernpfaden hilft, grundlegende mathematische Konzepte zu meistern: über 50 programmierte Komponenten, komplexe Schemata mit Zod, APIs mit React Query, mathematische Formeln mit MathJax und Bereitstellung als installierbare PWA.",
                "Entstanden in über 1400 Commits mit dem MERN Stack (React.js, Node.js, Express.js, MongoDB) und erweitert um KI-Integration (z. B. OpenAI API) für einen KI-Assistenten, der Studierende stärker einbindet.",
                "Ausgewählt, das Abschlussprojekt auf der FMEE Exhibition zu präsentieren.",
            ],
        },
        "skill-sight.webp": {
            name: "Skill Sight (KI-gestützte Plattform für Einstellungstests)",
            title: "Skill Sight",
            short: "Eine Recruiting-Plattform, auf der HR-Teams Assessments erstellen und ein KI-Dienst bei der Bewertung der Kandidaten hilft.",
            imageAlt:
                "Tonmodell eines Monitors mit einer Liste aktiver Stellen, mit drei bewerteten Kandidatenkarten, einer Lupe, einem Klemmbrett und einem kleinen Roboter",
            note: "Der Hosting-Tarif des Projekts ist abgelaufen, daher kann es derzeit nicht live angesehen werden, außer nach lokalem Herunterladen.",
            bullets: [
                "Entwickelte eine Full-Stack-Recruiting-Plattform, auf der HR-Nutzer Stellen ausschreiben und Assessments mit vielfältigen Fragetypen erstellen und Kandidaten sich bewerben und ihren Fortschritt verfolgen, mit rollenbasierter Authentifizierung und einem Admin-Dashboard mit Übersichtsdiagrammen und Paginierung.",
                "Integrierte eine KI-gestützte Bewertung und Begründung der Kandidaten-Assessments über eine eigene KI-Dienstschicht.",
                "Entwickelt mit Python, FastAPI, Pydantic, SQLAlchemy und Alembic im Backend sowie React.js, TypeScript, Vite, React Router, TailwindCSS, Axios und React Query im Frontend, mit Pytest-Tests und Pre-Commit-Tooling.",
            ],
        },
        "wellness.webp": {
            name: "Wellness Vet Clinic",
            title: "Wellness Vet Clinic",
            short: "Kernmodule der Verwaltungswebsite einer Tierklinik, einschließlich Terminplanung.",
            imageAlt:
                "Tonmodell eines Laptops mit der Website der Wellness Veterinary Clinic, mit einem Welpen, einem Kalender, einem Pfotenabdruck, einem Knochen und einem grünen Kreuz",
            note: "Eine Demo meines allerersten Projekts für ein Unternehmen; nur diesen Teil davon kann ich veröffentlichen.",
            bullets: [
                "Entwarf und erstellte Kernmodule der Website eines Verwaltungssystems für eine Tierklinik, darunter Terminplanung, Benutzeroberflächen und Paginierung. Für ein Unternehmen zur Unterstützung seiner Plattformziele entwickelt, mit React.js, TypeScript, SASS/SCSS und weiteren Technologien.",
            ],
        },
        "solitaire.webp": {
            name: "Solitaire",
            title: "Solitaire",
            short: "Ein vollständiges Solitaire-Spiel, später mit Electron.js vom Web auf den Desktop portiert.",
            imageAlt: "Tonmodell eines Monitors mit dem Solitaire-Spiel, mit einem Fächer aus Spielkarten, einem Stapel Spielsteine und einer goldenen Schachtel",
            bullets: [
                "Entwickelte ein voll funktionsfähiges Solitaire-Spiel mit komplexer Spiellogik, später mit Electron.js für plattformübergreifende Kompatibilität vom Web auf den Desktop portiert. Wandte zentrale Software-Entwurfsmuster an (z. B. State, Observer), um Spielablauf und UI-Aktualisierungen zu steuern.",
            ],
        },
        "chess.webp": {
            name: "Chess",
            title: "Chess",
            short: "Ein vollständig spielbares Schachspiel mit eigenen Themes, umschaltbaren Regeln und Zugtipps.",
            imageAlt: "Tonmodell eines Laptops mit dem Schachspiel, mit einem goldenen König, einem Springer, zwei Bauern, einem Turm und einer Farbpalette",
            bullets: [
                "Programmierte ein vollständig spielbares Schachspiel in React.js mit umfangreichen Anpassungsmöglichkeiten, darunter Themes für Brett und Figuren, umschaltbare Spielregeln und Zugtipps. Setzte die Spiellogik mit funktionaler Programmierung (FP) um, mit effizientem State-Management über Redux Toolkit.",
            ],
        },
        "sudoku.webp": {
            name: "Sudoku",
            title: "Sudoku",
            short: "Ein Sudoku-Spiel mit Rätselerzeugung, Hinweisen und einem Backtracking-Löser, in reinem JavaScript.",
            imageAlt:
                "Tonmodell eines Laptops mit dem Sudoku-Spiel, mit nummerierten Spielsteinen, einer davon golden, einer Stoppuhr, einem Bleistift und einer Glühbirne",
            bullets: [
                "Entwickelte ein responsives Sudoku-Spiel in reinem HTML, CSS und JavaScript mit Rätselerzeugung, Eingabeprüfung, Hinweissystem und einem Backtracking-Löser, mit klarer Oberfläche und als Beleg starker algorithmischer Problemlösung (rekursives Backtracking, Constraint Propagation).",
            ],
        },
    },
    education: [
        {
            degree: "Bachelor of Engineering (BE) in Informationstechnik (ITE)",
            school: "Syrian Virtual University (SVU)",
            place: "Damaskus, Syrien",
        },
        {
            degree: "Bachelor of Applied Science (BASc) in Informatik (CS)",
            school: "Universität Damaskus",
            place: "Damaskus, Syrien",
            detail: "Note: 86,47 % (GPA 3,45)",
        },
    ],
    skillGroups: [
        "Kern",
        "Programmiersprachen",
        "Frontend",
        "Backend",
        "State, Formulare und Validierung",
        "DevOps und Cloud",
        "KI-Engineering",
        "Engineering-Praktiken",
        "Führung und Zusammenarbeit",
        "Grundkenntnisse",
    ],
    skills: {
        "Data Structures": "Datenstrukturen",
        Algorithms: "Algorithmen",
        "Object-Oriented Programming (OOP)": "Objektorientierte Programmierung (OOP)",
        "Responsive Web Design": "Responsives Webdesign",
        Authentication: "Authentifizierung",
        "Semantic Search": "Semantische Suche",
        Testing: "Testen",
        "Functional Programming (FP)": "Funktionale Programmierung (FP)",
        "Design Patterns": "Entwurfsmuster",
        "SOLID Principles": "SOLID-Prinzipien",
        "Code Review": "Code-Review",
        "Agile Methodologies": "Agile Methoden",
        "Task Prioritization": "Priorisierung von Aufgaben",
        "Cross-Functional Collaboration": "Bereichsübergreifende Zusammenarbeit",
        Communication: "Kommunikation",
        "Problem-Solving": "Problemlösung",
    },
};
