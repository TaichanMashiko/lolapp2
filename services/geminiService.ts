import { GoogleGenAI, Type } from "@google/genai";
import { GEMINI_API_KEY, GEMINI_MODEL } from '../constants';
import { Advice } from '../types';

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

export const analyzeVideo = async (url: string, additionalNotes: string = ''): Promise<Advice[]> => {
  try {
    const prompt = `
      Analyze the provided YouTube video URL (or search for it contextually). 
      Extract specific League of Legends advice and actionable tips.
      
      The user is asking for advice based on this video: ${url}.
      Additional context: ${additionalNotes}.

      Return a list of strategic advice items.
      Strictly follow the JSON schema provided.
    `;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              content: {
                type: Type.STRING,
                description: 'The specific advice or action to take.',
              },
              role_tags: {
                type: Type.STRING,
                description: 'Comma separated roles this applies to (e.g. "Top, Mid" or "General").',
              },
              champion_tags: {
                type: Type.STRING,
                description: 'Comma separated champions this applies to (e.g. "Ahri, Yasuo" or "General").',
              },
              category: {
                type: Type.STRING,
                description: 'Category of advice: Lane Phase, Teamfight, Vision, Macro.',
              },
              importance: {
                type: Type.STRING,
                description: 'High, Medium, or Low.',
                enum: ['High', 'Medium', 'Low']
              },
            },
            required: ['content', 'role_tags', 'champion_tags', 'category', 'importance'],
          },
        },
      },
    });

    if (response.text) {
      const result = JSON.parse(response.text);
      // Add source URL to the parsed result
      return result.map((item: any) => ({ ...item, source_url: url }));
    }
    
    return [];
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw new Error("Failed to analyze video. Please check the URL and try again.");
  }
};
