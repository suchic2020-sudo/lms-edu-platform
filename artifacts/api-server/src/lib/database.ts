import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "..", "..", "database.db");

export const db = new Database(dbPath);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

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

  const subjectCount = (db.prepare("SELECT COUNT(*) as count FROM subjects").get() as { count: number }).count;

  if (subjectCount === 0) {
    const insertSubject = db.prepare(
      "INSERT INTO subjects (title, slug, description, is_published) VALUES (?, ?, ?, ?)"
    );
    const insertSection = db.prepare(
      "INSERT INTO sections (subject_id, title, order_index) VALUES (?, ?, ?)"
    );
    const insertVideo = db.prepare(
      "INSERT INTO videos (section_id, title, description, youtube_url, order_index, duration_seconds) VALUES (?, ?, ?, ?, ?, ?)"
    );

    const jsSubject = insertSubject.run(
      "JavaScript Fundamentals",
      "javascript-fundamentals",
      "Learn the core concepts of JavaScript programming from variables and functions to async/await and modern ES6+ features.",
      1
    );

    const jsSection1 = insertSection.run(jsSubject.lastInsertRowid, "Getting Started with JavaScript", 1);
    insertVideo.run(jsSection1.lastInsertRowid, "Introduction to JavaScript", "What is JavaScript and how does it work in the browser?", "dQw4w9WgXcQ", 1, 600);
    insertVideo.run(jsSection1.lastInsertRowid, "Variables and Data Types", "Learn about var, let, const, and JavaScript data types.", "PkZNo7MFNFg", 2, 900);
    insertVideo.run(jsSection1.lastInsertRowid, "Functions and Scope", "Understanding function declarations, expressions, and scope.", "xUI5Tsl2JpY", 3, 720);

    const jsSection2 = insertSection.run(jsSubject.lastInsertRowid, "Advanced JavaScript", 2);
    insertVideo.run(jsSection2.lastInsertRowid, "Arrays and Objects", "Working with arrays, objects, and their built-in methods.", "oigfaZ5ApsM", 1, 850);
    insertVideo.run(jsSection2.lastInsertRowid, "Promises and Async/Await", "Mastering asynchronous JavaScript with promises and async/await.", "PoRJizGit_0", 2, 1100);
    insertVideo.run(jsSection2.lastInsertRowid, "ES6+ Features", "Arrow functions, destructuring, spread operator, and more.", "NCwa_xi0Uuc", 3, 780);

    const pySubject = insertSubject.run(
      "Python Basics",
      "python-basics",
      "Start your Python journey with this comprehensive beginner course covering syntax, data structures, and object-oriented programming.",
      1
    );

    const pySection1 = insertSection.run(pySubject.lastInsertRowid, "Python Fundamentals", 1);
    insertVideo.run(pySection1.lastInsertRowid, "Python Introduction", "What is Python and why is it so popular?", "kqtD5dpn9C8", 1, 540);
    insertVideo.run(pySection1.lastInsertRowid, "Variables and Types in Python", "Python variables, strings, numbers, and type conversion.", "_uQrJ0TkZlc", 2, 820);
    insertVideo.run(pySection1.lastInsertRowid, "Control Flow", "If statements, loops, and conditional expressions in Python.", "DZwmZ8Usvnk", 3, 760);

    const pySection2 = insertSection.run(pySubject.lastInsertRowid, "Python Data Structures", 2);
    insertVideo.run(pySection2.lastInsertRowid, "Lists and Tuples", "Creating and manipulating lists and tuples in Python.", "W8KRzm-HUcc", 1, 680);
    insertVideo.run(pySection2.lastInsertRowid, "Dictionaries and Sets", "Using dictionaries and sets for data storage.", "daefaLgNkw0", 2, 720);
    insertVideo.run(pySection2.lastInsertRowid, "Functions in Python", "Defining functions, parameters, and return values.", "9Os0o3wzS_I", 3, 840);
  }
}

initializeDatabase();

export default db;
