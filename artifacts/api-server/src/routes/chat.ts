import { Router, IRouter } from "express";
import { authMiddleware } from "../middlewares/auth.js";

const router: IRouter = Router();

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      res.status(400).json({ error: "Message required" });
      return;
    }

    const hfResponse = await fetch(
      "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2",
      {
        method: "POST",
        headers: {
          "Authorization": "Bearer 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",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          inputs: `<s>[INST] You are a helpful course assistant. Answer this: ${message} [/INST]`,
          parameters: { max_new_tokens: 150, return_full_text: false },
          options: { wait_for_model: true }
        })
      }
    );
    const data = await hfResponse.json() as { generated_text?: string }[];
    const reply = data[0]?.generated_text || "Please try again.";
    res.json({ reply });
  } catch (error) {
    console.error("Chat error:", error);
    res.json({ reply: "Please try again in a moment." });
  }
});

export default router;
