import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function generateRotationPlan(currentCrop: string, soilCondition: string) {
  const prompt = `You are a professional agricultural expert. Provide a 4-year crop rotation plan in JSON format.
  Current Crop: ${currentCrop}
  Soil Condition: ${soilCondition}

  Return ONLY a JSON array of objects with the following structure:
  [
    { "year": 1, "crop": "string", "benefits": "string" },
    ... up to year 4
  ]
  
  Focus on improving soil health (nitrogen fixing, pest cycles) and yield.`;

  try {
    const result = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt
    });
    
    const text = result.text || "";
    
    // Attempt to extract JSON if it's wrapped in triple backticks
    const jsonMatch = text.match(/\[.*\]/s);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return JSON.parse(text);
  } catch (error) {
    console.error('Error generating rotation plan:', error);
    throw new Error('Failed to generate plan');
  }
}
