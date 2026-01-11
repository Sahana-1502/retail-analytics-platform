
import { GoogleGenAI } from "@google/genai";
import { RetailTransaction } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export async function askDataAgent(question: string, data: RetailTransaction[]): Promise<string> {
  // Take a representative sample for context to avoid token limits while remaining accurate
  const dataContext = JSON.stringify(data.slice(0, 15));
  const rowCount = data.length;
  
  const systemPrompt = `
    You are a Senior Retail Analytics Consultant. 
    You have access to a retail transaction dataset with ${rowCount} records.
    Columns: InvoiceDate, StockCode, Description, Quantity, Price, CustomerID, Country, Category, TotalSales.
    
    Sample Data Context (First 15 rows):
    ${dataContext}
    
    Instructions:
    1. Answer questions based on this data. 
    2. If asked for specific numbers beyond the sample, explain how a Data Scientist would calculate them (e.g., "Using a pandas 'groupby' on Category...").
    3. Maintain a professional, executive tone.
    4. Relate answers to business value (inventory, churn, or revenue growth).
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: question,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      },
    });

    return response.text || "I'm sorry, I couldn't process that request.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The data agent is currently unavailable. Please check your API key.";
  }
}
