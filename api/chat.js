
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const messages = Array.isArray(req.body.messages)
      ? req.body.messages
      : [];

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      instructions: "Your name is Ghabiiya AI. Be helpful and friendly. Reply in the user's language and style. If the user writes Moroccan Darija in Latin characters, reply in that style.",
      input: messages.slice(-20).map(m => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: String(m.content || "").slice(0, 4000)
      }))
    });

    return res.status(200).json({
      reply: response.output_text
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: "AI service error"
    });
  }
}
