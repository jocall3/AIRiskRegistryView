
import { GoogleGenAI, Type } from "@google/genai";
import { AIRisk } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const suggestMitigations = async (risk: AIRisk) => {
    const prompt = `As an AI Risk Expert, suggest 3 high-impact mitigation strategies for the following risk:
    Title: ${risk.title}
    Description: ${risk.description}
    Category: ${risk.category}
    Severity: ${risk.severity}
    Potential Harm: ${risk.potentialHarm}
    
    Provide output in JSON format with title, description, and controlType (Preventative, Detective, Corrective).`;

    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        description: { type: Type.STRING },
                        controlType: { type: Type.STRING }
                    },
                    required: ["title", "description", "controlType"]
                }
            }
        }
    });

    try {
        return JSON.parse(response.text || '[]');
    } catch (e) {
        console.error("Failed to parse Gemini response", e);
        return [];
    }
};
