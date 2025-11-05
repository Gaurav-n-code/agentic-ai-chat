import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { AIChat } from "./agent";
import { ChatRequest } from "./types";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.post("/chat", async (req: Request, res: Response) => {
  try {
    const { query } = req.body as ChatRequest;

    if (!query) {
      res.status(400).json({ error: "Query is required" });
      return;
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      res.status(500).json({ error: "GROQ_API_KEY not configured" });
      return;
    }

    res.setHeader("Content-Type", "application/json");
    res.setHeader("Transfer-Encoding", "chunked");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const agent = new AIChat(apiKey);

    for await (const event of agent.processQuery(query)) {
      res.write(JSON.stringify(event) + "\n");
    }

    res.end();
  } catch (error) {
    console.error("Error processing chat:", error);
    if (!res.headersSent) {
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }
});

app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Chat endpoint: POST http://localhost:${PORT}/chat`);
});
