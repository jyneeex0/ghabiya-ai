import "dotenv/config";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import OpenAI from "openai";

const app = express();
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "1mb" }));
app.use(express.static("public"));
app.use("/api/", rateLimit({ windowMs: 60_000, limit: 20 }));

app.post("/api/chat", async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) return res.status(503).json({error:"Mazal ma tzadat API key. Chof README."});
    const messages = req.body?.messages;
    if (!Array.isArray(messages) || !messages.length || messages.length > 30)
      return res.status(400).json({error:"Conversation ma sal7ach."});
    const input = messages.filter(m => ["user","assistant"].includes(m?.role) && typeof m?.content === "string")
      .map(m => ({role:m.role, content:m.content.slice(0,8000)}));
    const client = new OpenAI({apiKey:process.env.OPENAI_API_KEY});
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-6.2-astra",
      instructions: "Your name is Ghabiiya. You are a friendly, helpful AI assistant inspired by the conversational usefulness of ChatGPT, but you have your own identity. Understand Moroccan Darija written in Latin characters, Arabic, French, and English. Reply in the language and writing style the user uses. Be clear, warm, honest, and concise. Never claim to be ChatGPT or an OpenAI product.",
      input
    });
    res.json({reply:response.output_text || "Ma 3ndich jawab daba, 3awd jرب."});
  } catch (e) {
    console.error(e?.message || e);
    res.status(500).json({error:"Twa9e3 mochkil f jawab. T2kked mn API key w model."});
  }
});
app.listen(process.env.PORT || 3000, () => console.log("Ghabiiya AI: http://localhost:3000"));
