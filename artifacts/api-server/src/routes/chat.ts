import { Router, IRouter } from "express";
import { authMiddleware } from "../middlewares/auth.js";
import Groq from "groq-sdk";

const router: IRouter = Router();

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: "Message required" });

    const groq = new Groq({
      apiKey: process.env.GROQ_API_KEY
    });

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are a helpful course assistant for an online LMS. Answer student questions clearly and briefly in 2-3 sentences."
        },
        {
          role: "user",
          content: message
        }
      ],
      model: "llama-3.1-8b-instant",
      max_tokens: 150
    });

    const reply = completion.choices[0]?.message?.content ||
                  "Could you rephrase your question?";
    return res.json({ reply });

  } catch (error: any) {
    console.error("Chat error:", error.message);
    return res.json({ reply: "Please try again." });
  }
});

export default router;
