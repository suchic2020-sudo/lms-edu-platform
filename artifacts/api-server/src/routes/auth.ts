import { Router, IRouter } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "../lib/database.js";
import { authMiddleware, JWT_SECRET, AuthRequest } from "../middlewares/auth.js";

const router: IRouter = Router();

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      res.status(400).json({ error: "Name, email and password are required" });
      return;
    }

    const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
    if (existing) {
      res.status(400).json({ error: "Email already registered" });
      return;
    }

    const password_hash = await bcrypt.hash(password, 10);
    const created_at = new Date().toISOString();
    const result = db.prepare(
      "INSERT INTO users (name, email, password_hash, created_at) VALUES (?, ?, ?, ?)"
    ).run(name, email, password_hash, created_at);

    const user = { id: result.lastInsertRowid as number, name, email };
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });

    res.json({ token, user });
  } catch (err) {
    res.status(500).json({ error: "Registration failed" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required" });
      return;
    }

    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as {
      id: number;
      name: string;
      email: string;
      password_hash: string;
    } | undefined;

    if (!user) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ error: "Login failed" });
  }
});

router.get("/profile", authMiddleware, (req: AuthRequest, res) => {
  try {
    const user = db.prepare("SELECT id, name, email FROM users WHERE id = ?").get(req.userId) as {
      id: number;
      name: string;
      email: string;
    } | undefined;

    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    const subjects = db.prepare("SELECT id, title FROM subjects WHERE is_published = 1").all() as {
      id: number;
      title: string;
    }[];

    const progress = subjects.map((subject) => {
      const totalRow = db.prepare(`
        SELECT COUNT(v.id) as count FROM videos v
        JOIN sections s ON v.section_id = s.id
        WHERE s.subject_id = ?
      `).get(subject.id) as { count: number };

      const completedRow = db.prepare(`
        SELECT COUNT(vp.id) as count FROM video_progress vp
        JOIN videos v ON vp.video_id = v.id
        JOIN sections s ON v.section_id = s.id
        WHERE s.subject_id = ? AND vp.user_id = ? AND vp.is_completed = 1
      `).get(subject.id, req.userId) as { count: number };

      const total = totalRow.count;
      const completed = completedRow.count;
      const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

      return {
        subject_id: subject.id,
        subject_title: subject.title,
        total,
        completed,
        percent,
      };
    });

    res.json({ user, progress });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch profile" });
  }
});

export default router;
