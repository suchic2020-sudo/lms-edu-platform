import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "..", "..", "database.db");

export const db = new Database(dbPath);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

const insertSubject = db.prepare(
  "INSERT OR IGNORE INTO subjects (title, slug, description, is_published) VALUES (?, ?, ?, 1)"
);
const insertSection = db.prepare(
  "INSERT INTO sections (subject_id, title, order_index) VALUES (?, ?, ?)"
);
const insertVideo = db.prepare(
  "INSERT INTO videos (section_id, title, description, youtube_url, order_index, duration_seconds) VALUES (?, ?, ?, ?, ?, ?)"
);

function seedCourse(course: {
  title: string;
  slug: string;
  description: string;
  sections: { title: string; videos: { title: string; yt: string }[] }[];
}) {
  const existing = db.prepare("SELECT id FROM subjects WHERE slug = ?").get(course.slug) as { id: number } | undefined;
  if (existing) return;

  const subjectResult = insertSubject.run(course.title, course.slug, course.description);
  const subjectId = subjectResult.lastInsertRowid;

  for (let si = 0; si < course.sections.length; si++) {
    const section = course.sections[si];
    const sectionResult = insertSection.run(subjectId, section.title, si + 1);
    const sectionId = sectionResult.lastInsertRowid;

    for (let vi = 0; vi < section.videos.length; vi++) {
      const video = section.videos[vi];
      insertVideo.run(sectionId, video.title, "", video.yt, vi + 1, 600);
    }
  }
}

function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      email TEXT UNIQUE,
      password_hash TEXT,
      name TEXT,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS subjects (
      id INTEGER PRIMARY KEY,
      title TEXT,
      slug TEXT UNIQUE,
      description TEXT,
      is_published INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS sections (
      id INTEGER PRIMARY KEY,
      subject_id INTEGER,
      title TEXT,
      order_index INTEGER,
      FOREIGN KEY(subject_id) REFERENCES subjects(id)
    );

    CREATE TABLE IF NOT EXISTS videos (
      id INTEGER PRIMARY KEY,
      section_id INTEGER,
      title TEXT,
      description TEXT,
      youtube_url TEXT,
      order_index INTEGER,
      duration_seconds INTEGER,
      FOREIGN KEY(section_id) REFERENCES sections(id)
    );

    CREATE TABLE IF NOT EXISTS video_progress (
      id INTEGER PRIMARY KEY,
      user_id INTEGER,
      video_id INTEGER,
      is_completed INTEGER DEFAULT 0,
      last_position_seconds INTEGER DEFAULT 0,
      UNIQUE(user_id, video_id)
    );

    CREATE TABLE IF NOT EXISTS refresh_tokens (
      id INTEGER PRIMARY KEY,
      user_id INTEGER,
      token_hash TEXT,
      expires_at TEXT,
      revoked_at TEXT
    );
  `);

  // Seed all courses (INSERT OR IGNORE + slug check ensures idempotency)
  seedCourse({
    title: "JavaScript Fundamentals",
    slug: "javascript-fundamentals",
    description: "Learn the core concepts of JavaScript programming from variables and functions to async/await and modern ES6+ features.",
    sections: [
      {
        title: "Getting Started with JavaScript",
        videos: [
          { title: "Introduction to JavaScript", yt: "dQw4w9WgXcQ" },
          { title: "Variables and Data Types", yt: "PkZNo7MFNFg" },
          { title: "Functions and Scope", yt: "xUI5Tsl2JpY" },
        ],
      },
      {
        title: "Advanced JavaScript",
        videos: [
          { title: "Arrays and Objects", yt: "oigfaZ5ApsM" },
          { title: "Promises and Async/Await", yt: "PoRJizGit_0" },
          { title: "ES6+ Features", yt: "NCwa_xi0Uuc" },
        ],
      },
    ],
  });

  seedCourse({
    title: "Python Basics",
    slug: "python-basics",
    description: "Start your Python journey with this comprehensive beginner course covering syntax, data structures, and object-oriented programming.",
    sections: [
      {
        title: "Python Fundamentals",
        videos: [
          { title: "Python Introduction", yt: "kqtD5dpn9C8" },
          { title: "Variables and Types in Python", yt: "_uQrJ0TkZlc" },
          { title: "Control Flow", yt: "DZwmZ8Usvnk" },
        ],
      },
      {
        title: "Python Data Structures",
        videos: [
          { title: "Lists and Tuples", yt: "W8KRzm-HUcc" },
          { title: "Dictionaries and Sets", yt: "daefaLgNkw0" },
          { title: "Functions in Python", yt: "9Os0o3wzS_I" },
        ],
      },
    ],
  });

  seedCourse({
    title: "React JS Complete Course",
    slug: "react-js",
    description: "Master React from scratch - components, hooks, state management and building real projects",
    sections: [
      {
        title: "React Basics",
        videos: [
          { title: "Introduction to React", yt: "dGcsHjCl-Bw" },
          { title: "JSX and Components", yt: "SqcY0GlETPk" },
          { title: "Props and State", yt: "IYvD9oBCuJI" },
        ],
      },
      {
        title: "React Hooks",
        videos: [
          { title: "useState Hook", yt: "O6P86uwfdR0" },
          { title: "useEffect Hook", yt: "0ZJgIjIuY7U" },
          { title: "Custom Hooks", yt: "6ThXsUwLWvc" },
        ],
      },
    ],
  });

  seedCourse({
    title: "Node.js Backend Development",
    slug: "nodejs-backend",
    description: "Build powerful backend APIs with Node.js, Express and databases",
    sections: [
      {
        title: "Node Fundamentals",
        videos: [
          { title: "What is Node.js", yt: "TlB_eWDSMt4" },
          { title: "Node Modules", yt: "xHLd36QoS4k" },
          { title: "File System", yt: "U57kU311-nE" },
        ],
      },
      {
        title: "Express Framework",
        videos: [
          { title: "Express Setup", yt: "L72fhGm1tfE" },
          { title: "REST APIs", yt: "fgTGADljAeg" },
          { title: "Middleware", yt: "lY6icfhap2o" },
        ],
      },
    ],
  });

  seedCourse({
    title: "Python Data Science",
    slug: "python-data-science",
    description: "Learn data analysis, visualization and machine learning with Python",
    sections: [
      {
        title: "Python for Data",
        videos: [
          { title: "NumPy Basics", yt: "QUT1VHiLmmI" },
          { title: "Pandas Tutorial", yt: "vmEHCJofvqg" },
          { title: "Data Visualization", yt: "a9UrKTVEeZA" },
        ],
      },
      {
        title: "Machine Learning",
        videos: [
          { title: "ML Introduction", yt: "Gv9_4yMHFhI" },
          { title: "Scikit Learn", yt: "0Lt9w8BxhTY" },
          { title: "Linear Regression", yt: "nk2CQITm_eo" },
        ],
      },
    ],
  });

  seedCourse({
    title: "Database & SQL",
    slug: "database-sql",
    description: "Master SQL databases, queries, joins and database design from basics to advanced",
    sections: [
      {
        title: "SQL Basics",
        videos: [
          { title: "SQL Introduction", yt: "HXV3zeQKqGY" },
          { title: "SELECT Queries", yt: "p3qvj9hO_Bo" },
          { title: "Joins Explained", yt: "9yeOJ0ZMUYw" },
        ],
      },
      {
        title: "Advanced SQL",
        videos: [
          { title: "Subqueries", yt: "nWeW3sCmD2k" },
          { title: "Indexes", yt: "fsG1XaZEa78" },
          { title: "Database Design", yt: "ztHopE5bKbU" },
        ],
      },
    ],
  });

  seedCourse({
    title: "CSS and UI Design",
    slug: "css-ui-design",
    description: "Create beautiful responsive websites with CSS, Flexbox, Grid and modern design",
    sections: [
      {
        title: "CSS Fundamentals",
        videos: [
          { title: "CSS Basics", yt: "yfoY53QXEnI" },
          { title: "Flexbox", yt: "fYq5PXgSsbE" },
          { title: "CSS Grid", yt: "9zBsdzdE4sM" },
        ],
      },
      {
        title: "Modern CSS",
        videos: [
          { title: "Animations", yt: "YszOvzqMaHA" },
          { title: "Responsive Design", yt: "srvUrn5pSPk" },
          { title: "Tailwind CSS", yt: "pfaSUYaSgpY" },
        ],
      },
    ],
  });

  seedCourse({
    title: "Git and GitHub",
    slug: "git-github",
    description: "Learn version control with Git and collaborate on projects using GitHub",
    sections: [
      {
        title: "Git Basics",
        videos: [
          { title: "Git Introduction", yt: "RGOj5yH7evk" },
          { title: "Commits and Branches", yt: "e2IbciyFybY" },
          { title: "Merging", yt: "XX-Ehs7HgKM" },
        ],
      },
      {
        title: "GitHub",
        videos: [
          { title: "GitHub Setup", yt: "nhNq2kIvi9s" },
          { title: "Pull Requests", yt: "For9VtrltDI" },
          { title: "GitHub Actions", yt: "R8_veQiYBjI" },
        ],
      },
    ],
  });
}

initializeDatabase();

export default db;
