import { Router, IRouter } from "express";
import db from "../lib/database.js";
import { authMiddleware, AuthRequest } from "../middlewares/auth.js";

const router: IRouter = Router();

router.get("/", (_req, res) => {
  try {
    const subjects = db.prepare("SELECT * FROM subjects WHERE is_published = 1").all();
    res.json(subjects);
  } catch {
    res.status(500).json({ error: "Failed to fetch subjects" });
  }
});

router.get("/:id", (req, res) => {
  try {
    const subject = db.prepare("SELECT * FROM subjects WHERE id = ? AND is_published = 1").get(req.params.id);
    if (!subject) {
      res.status(404).json({ error: "Subject not found" });
      return;
    }
    res.json(subject);
  } catch {
    res.status(500).json({ error: "Failed to fetch subject" });
  }
});

router.get("/:id/tree", authMiddleware, (req: AuthRequest, res) => {
  try {
    const subject = db.prepare("SELECT * FROM subjects WHERE id = ? AND is_published = 1").get(req.params.id) as {
      id: number;
      title: string;
      slug: string;
      description: string;
      is_published: number;
    } | undefined;

    if (!subject) {
      res.status(404).json({ error: "Subject not found" });
      return;
    }

    const sections = db.prepare(
      "SELECT * FROM sections WHERE subject_id = ? ORDER BY order_index"
    ).all(subject.id) as { id: number; subject_id: number; title: string; order_index: number }[];

    const allVideosInSubject = db.prepare(`
      SELECT v.id FROM videos v
      JOIN sections s ON v.section_id = s.id
      WHERE s.subject_id = ?
      ORDER BY s.order_index, v.order_index
    `).all(subject.id) as { id: number }[];

    const completedVideoIds = new Set(
      (db.prepare(`
        SELECT video_id FROM video_progress
        WHERE user_id = ? AND is_completed = 1
      `).all(req.userId) as { video_id: number }[]).map((r) => r.video_id)
    );

    const sectionsWithVideos = sections.map((section) => {
      const videos = db.prepare(
        "SELECT * FROM videos WHERE section_id = ? ORDER BY order_index"
      ).all(section.id) as {
        id: number;
        section_id: number;
        title: string;
        description: string;
        youtube_url: string;
        order_index: number;
        duration_seconds: number;
      }[];

      const videosWithLocked = videos.map((video) => {
        const videoIndexInSubject = allVideosInSubject.findIndex((v) => v.id === video.id);
        let locked = false;
        if (videoIndexInSubject > 0) {
          const prevVideo = allVideosInSubject[videoIndexInSubject - 1];
          locked = !completedVideoIds.has(prevVideo.id);
        }
        return {
          ...video,
          locked,
          is_completed: completedVideoIds.has(video.id),
        };
      });

      return { ...section, videos: videosWithLocked };
    });

    res.json({ ...subject, sections: sectionsWithVideos });
  } catch {
    res.status(500).json({ error: "Failed to fetch subject tree" });
  }
});

export default router;
