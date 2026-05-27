import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));

  // API Route for Gemini
  app.post("/api/chat", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "GEMINI_API_KEY environment variable is missing" });
      }

      const { input, imageData, mimeType, mode = "Agriculture" } = req.body;
      const ai = new GoogleGenAI({ apiKey });

      let specializedPrompt = "You are a professional agricultural expert assistant for the AgriVerse platform.";
      
      switch (mode) {
         case "General":
            specializedPrompt = "You are a smart assistant for the AgriVerse platform, providing general help.";
            break;
         case "Market":
            specializedPrompt = "You are a market analyst AI for AgriVerse, specialized in commodity prices, market trends, supply/demand graphs, and forecasting.";
            break;
         case "Research":
            specializedPrompt = "You are an agricultural researcher AI for AgriVerse, specializing in agronomy papers, field studies, and experimental data.";
            break;
         case "Agriculture":
         default:
            specializedPrompt = "You are a professional agronomist AI for AgriVerse, specialized in crop health, identifying diseases from photos, and soil management.";
            break;
      }

      const promptText = `${specializedPrompt}
      IMPORTANT CONTEXT: The user's active farm profile is located in "Sector 4, West Region" and primarily has "Clay Soil". Consider this context for any tailored advice or recommendations.
      If the user uploads an image, analyze it thoroughly (e.g. disease identification, graph interpretation) based on your ${mode} specialization.
      Keep your response concise, practical, and helpful. 
      Query: ${input || 'Analyze this image.'}`;

      let contents: any = promptText;

      if (imageData && mimeType) {
        contents = [
          {
            role: "user",
            parts: [
              { text: promptText },
              {
                inlineData: {
                  data: imageData,
                  mimeType: mimeType
                }
              }
            ]
          }
        ];
      }

      const result = await ai.models.generateContent({
        model: "gemini-2.5-flash", 
        contents: contents
      });

      const text = result.text || "I couldn't generate a response. Please try again.";
      res.json({ text });
    } catch (error: any) {
      let errorMessage = error.message;
      if (typeof error === 'object' && !errorMessage) {
         try {
           errorMessage = JSON.stringify(error);
         } catch (e) {}
      }
      const errStr = errorMessage?.toLowerCase() || '';
      if (errStr.includes('api key not valid') || errStr.includes('api_key_invalid')) {
         console.warn("Gemini proxy warning: Invalid API key.");
      } else {
         console.error("Gemini proxy error:", error);
      }
      res.status(500).json({ error: errorMessage || "Failed to generate content" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
