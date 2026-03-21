import { Router, IRouter } from "express";
import db from "../lib/database.js";
import { authMiddleware, AuthRequest } from "../middlewares/auth.js";

const router: IRouter = Router();

router.get("/:id", authMiddleware, (req: AuthRequest, res) => {
  try {
    const video = db.prepare("SELECT * FROM videos WHERE id = ?").get(req.params.id) as {
      id: number;
      section_id: number;
      title: string;
      description: string;
      youtube_url: string;
      order_index: number;
      duration_seconds: number;
    } | undefined;

    if (!video) {
      res.status(404).json({ error: "Video not found" });
      return;
    }

    const section = db.prepare("SELECT * FROM sections WHERE id = ?").get(video.section_id) as {
      id: number;
      subject_id: number;
    };

    const allVideosInSubject = db.prepare(`
      SELECT v.id FROM videos v
      JOIN sections s ON v.section_id = s.id
      WHERE s.subject_id = ?
      ORDER BY s.order_index, v.order_index
    `).all(section.subject_id) as { id: number }[];

    const videoIndex = allVideosInSubject.findIndex((v) => v.id === video.id);

    const completedVideoIds = new Set(
      (db.prepare(`
        SELECT video_id FROM video_progress
        WHERE user_id = ? AND is_completed = 1
      `).all(req.userId) as { video_id: number }[]).map((r) => r.video_id)
    );

    let locked = false;
    if (videoIndex > 0) {
      const prevVideo = allVideosInSubject[videoIndex - 1];
      locked = !completedVideoIds.has(prevVideo.id);
    }

    const progressRow = db.prepare(
      "SELECT is_completed, last_position_seconds FROM video_progress WHERE user_id = ? AND video_id = ?"
    ).get(req.userId, video.id) as { is_completed: number; last_position_seconds: number } | undefined;

    const prev_video_id = videoIndex > 0 ? allVideosInSubject[videoIndex - 1].id : null;
    const next_video_id = videoIndex < allVideosInSubject.length - 1 ? allVideosInSubject[videoIndex + 1].id : null;

    res.json({
      ...video,
      locked,
      is_completed: progressRow ? progressRow.is_completed === 1 : false,
      last_position_seconds: progressRow ? progressRow.last_position_seconds : 0,
      prev_video_id,
      next_video_id,
      subject_id: section.subject_id,
    });
  } catch {
    res.status(500).json({ error: "Failed to fetch video" });
  }
});

export default router;
