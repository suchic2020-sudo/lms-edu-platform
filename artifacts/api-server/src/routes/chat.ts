import { Router, IRouter } from "express";
import { authMiddleware } from "../middlewares/auth.js";
import OpenAI from "openai";

const router: IRouter = Router();

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
});

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      res.status(400).json({ error: "Message required" });
      return;
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages: [
        {
          role: "system",
          content: "You are a helpful AI course assistant. Help students with their learning questions about programming, technology, and the courses they are studying. Be concise and educational.",
        },
        { role: "user", content: message },
      ],
      max_completion_tokens: 8192,
    });

    const reply = completion.choices[0]?.message?.content || "I understand your question. Please try rephrasing it.";
    res.json({ reply });
  } catch (error) {
    console.error("Chat error:", error);
    res.json({ reply: "Please try again in a moment." });
  }
});

export default router;
