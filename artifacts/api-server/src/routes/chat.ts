import { Router, IRouter } from "express";
import { authMiddleware } from "../middlewares/auth.js";

const router: IRouter = Router();

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: "Message required" });

    const hfResponse = await fetch(
      "https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.HF_TOKEN}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          inputs: { text: message },
          options: { wait_for_model: true }
        })
      }
    );

    const data = await hfResponse.json() as any;
    console.log("HF Response:", JSON.stringify(data));

    if (data.error) {
      return res.json({ reply: "Please send your message again in 10 seconds." });
    }

    const reply = data?.generated_text ||
                  data[0]?.generated_text ||
                  data?.conversation?.generated_responses?.slice(-1)[0] ||
                  "Could you rephrase your question?";

    return res.json({ reply });

  } catch (error: any) {
    console.error("Chat error:", error.message);
    return res.json({ reply: "Please try again." });
  }
});

export default router;
