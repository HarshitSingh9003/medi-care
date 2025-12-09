import { GoogleGenAI } from "@google/genai";
import { Patient, TemperatureRecord, DoctorVisit } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generatePatientSummary = async (
  patient: Patient,
  temps: TemperatureRecord[],
  visits: DoctorVisit[]
): Promise<string> => {
  try {
    // Format data for the prompt
    const recentTemps = temps
      .slice(-5)
      .map(t => `${t.tempValue}°C on ${new Date(t.timestamp).toLocaleDateString()}`)
      .join(', ');
    
    const recentNotes = visits
      .slice(-3)
      .map(v => `[${new Date(v.visitedOn).toLocaleDateString()}] ${v.doctorNotes}`)
      .join('\n');

    const prompt = `
      You are a medical assistant AI. Summarize the condition of the following patient for a doctor review.
      
      Patient: ${patient.name} (Age: ${patient.age})
      Admission Date: ${new Date(patient.admissionDate).toLocaleDateString()}
      Initial Condition: ${patient.initialCondition}
      
      Recent Vitals (Temperature):
      ${recentTemps || "No recent temperature records."}
      
      Recent Doctor Notes:
      ${recentNotes || "No recent doctor notes."}
      
      Please provide a concise 3-sentence summary of their progress and trend. Highlighting if they are trending towards fever-free.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Unable to generate summary.";
  } catch (error) {
    console.error("Error generating summary:", error);
    return "AI Summary currently unavailable. Please check API Key configuration.";
  }
};