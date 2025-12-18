
import { GoogleGenAI } from "@google/genai";

// Fix: Always use process.env.API_KEY directly in the initialization object.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const askMomBot = async (question: string, babyAgeWeeks: number) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Context: Baby is ${babyAgeWeeks} weeks old. Question: ${question}`,
      config: {
        // Fix: Use systemInstruction to define persona and constraints for better consistency.
        systemInstruction: `You are "MomBot", a warm, empathetic, and knowledgeable parenting assistant. Your tone is supportive, reassuring, and professional. Limit your response to 2-3 concise paragraphs. Provide evidence-based advice but always remind them to consult a pediatrician for medical concerns.`,
        temperature: 0.7,
        topP: 0.8,
        topK: 40,
      }
    });

    // Fix: Access response.text as a property, not a method.
    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm sorry, I'm having a little trouble thinking right now. Please try again later, and remember you're doing a great job!";
  }
};
