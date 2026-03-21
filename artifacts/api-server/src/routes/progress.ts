import { Router, IRouter } from "express";
import db from "../lib/database.js";
import { authMiddleware, AuthRequest } from "../middlewares/auth.js";

const router: IRouter = Router();

router.get("/:subjectId", authMiddleware, (req: AuthRequest, res) => {
  try {
    const totalRow = db.prepare(`
      SELECT COUNT(v.id) as count FROM videos v
      JOIN sections s ON v.section_id = s.id
      WHERE s.subject_id = ?
    `).get(req.params.subjectId) as { count: number };

    const completedRow = db.prepare(`
      SELECT COUNT(vp.id) as count FROM video_progress vp
      JOIN videos v ON vp.video_id = v.id
      JOIN sections s ON v.section_id = s.id
      WHERE s.subject_id = ? AND vp.user_id = ? AND vp.is_completed = 1
    `).get(req.params.subjectId, req.userId) as { count: number };

    const total = totalRow.count;
    const completed = completedRow.count;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

    res.json({ total, completed, percent });
  } catch {
    res.status(500).json({ error: "Failed to fetch progress" });
  }
});

router.post("/video/:videoId", authMiddleware, (req: AuthRequest, res) => {
  try {
    const { is_completed, last_position_seconds } = req.body;
    const videoId = parseInt(req.params.videoId, 10);

    db.prepare(`
      INSERT INTO video_progress (user_id, video_id, is_completed, last_position_seconds)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(user_id, video_id) DO UPDATE SET
        is_completed = excluded.is_completed,
        last_position_seconds = excluded.last_position_seconds
    `).run(req.userId, videoId, is_completed ? 1 : 0, last_position_seconds ?? 0);

    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Failed to update progress" });
  }
});

export default router;
