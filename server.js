import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

// Cloud Run provides the PORT environment variable
const port = process.env.PORT || 8080;

// Initialize the Gemini SDK
// It checks both GEMINI_API_KEY and VITE_GEMINI_API_KEY to ensure it works
const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY 
});

// Serve the static files built by Vite
app.use(express.static(path.join(__dirname, 'dist')));

app.post('/api/generate', async (req, res) => {
  try {
    const { content } = req.body;
    
    if (!content) {
      return res.status(400).json({ error: "Content is required" });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyze the following text for Generative Engine Optimization (GEO). 
                 Act as an AI search engine reading this content.
                 1. Assign a GEO Score from 0 to 100 based on how easily an AI can extract key facts and entities.
                 2. Extract a list of the 3-5 most important entities (concepts, products, technologies) with an importance weight (0-100) for each.
                 3. Provide a brief 1-sentence feedback on optimization.
                 4. Suggest an optimized Meta Title, Meta Description, and Meta Keywords.
                 5. Suggest 2-3 additional points or content gaps to include in the article.
                 
                 Text: ${content}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER, description: "GEO Score from 0 to 100" },
            entities: { 
              type: Type.ARRAY, 
              items: { 
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  weight: { type: Type.NUMBER, description: "Importance weight from 0 to 100" }
                },
                required: ["name", "weight"]
              },
              description: "Array of extracted key entities with weights"
            },
            feedback: { type: Type.STRING, description: "Short advice on improving GEO" },
            metaTitle: { type: Type.STRING, description: "Suggested Meta Title" },
            metaDescription: { type: Type.STRING, description: "Suggested Meta Description" },
            metaKeywords: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Suggested Meta Keywords" },
            additionalRecommendations: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Additional points to include" }
          },
          required: ["score", "entities", "feedback", "metaTitle", "metaDescription", "metaKeywords", "additionalRecommendations"]
        }
      }
    });

    res.json({ text: response.text });
  } catch (error) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: "Failed to generate content" });
  }
});

// For any other requests, serve index.html (This allows React Router to work)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
