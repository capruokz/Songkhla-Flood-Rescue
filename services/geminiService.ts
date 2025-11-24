import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult } from "../types";

const apiKey = process.env.API_KEY || '';

// Define the response schema strictly
const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    priority: {
      type: Type.STRING,
      enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'],
      description: "Priority level based on urgency. CRITICAL=Life threatening/Medical, HIGH=Trapped/No Food, MEDIUM=Safe but stuck, LOW=Info."
    },
    summary: {
      type: Type.STRING,
      description: "A very short summary (max 10 words) of the situation in Thai."
    },
    needs: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of specific needs (e.g., Food, Boat, Medicine) in Thai."
    },
    safetyAdvice: {
      type: Type.STRING,
      description: "One sentence of immediate safety advice for the victim in Thai."
    }
  },
  required: ["priority", "summary", "needs", "safetyAdvice"]
};

export const analyzeDistressCall = async (text: string): Promise<AnalysisResult> => {
  if (!apiKey) {
    console.warn("API Key not found, returning default analysis.");
    return {
      priority: 'HIGH',
      summary: 'รอการตรวจสอบ',
      needs: ['เจ้าหน้าที่'],
      safetyAdvice: 'โปรดอยู่ในที่สูงและเตรียมพร้อม'
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze this flood rescue request from Songkhla, Thailand. Text: "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        systemInstruction: "You are an emergency triage AI. Be conservative. If medical help, children, or elderly are mentioned, mark CRITICAL. Return fields in Thai language."
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from AI");
    }

    return JSON.parse(resultText) as AnalysisResult;

  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    // Fallback
    return {
      priority: 'HIGH',
      summary: 'รอการตรวจสอบ (AI Error)',
      needs: ['เจ้าหน้าที่'],
      safetyAdvice: 'โปรดอยู่ในที่สูงและรักษาการสื่อสาร'
    };
  }
};