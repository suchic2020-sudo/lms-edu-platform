import { Router, IRouter } from "express";
import { authMiddleware } from "../middlewares/auth.js";

const router: IRouter = Router();

router.post("/", authMiddleware, async (req, res) => {
  try {
    const hfResponse = await fetch(
      "https://api-inference.huggingface.co/models/facebook/blenderbot-400M-distill",
      {
        method: "POST",
        headers: {
          "Authorization": "Bearer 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",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ inputs: req.body.message })
      }
    );
    const hfData = await hfResponse.json() as { error?: string; generated_text?: string }[] | { error?: string };
    if (!Array.isArray(hfData) && hfData.error) {
      return res.json({ reply: "I am still loading, please try again in 20 seconds." });
    }
    const data = hfData as { generated_text?: string }[];
    res.json({ reply: data[0]?.generated_text || "Sorry, no response." });
  } catch {
    res.status(500).json({ error: "Chat request failed" });
  }
});

export default router;
