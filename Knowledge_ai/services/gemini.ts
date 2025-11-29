import { GoogleGenAI, Chat, Part, Content } from "@google/genai";
import { UploadedFile, Message } from "../types";

// Helper to sanitize base64 (remove data URL prefix if present for API usage if needed, 
// though inlineData usually expects the raw base64 data without prefix in some contexts, 
// @google/genai often handles it if we pass the right structure).
// However, the cleanest way is to strip the header `data:image/png;base64,`.
const extractBase64Data = (dataUrl: string): string => {
  const matches = dataUrl.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
  if (matches && matches.length === 3) {
    return matches[2];
  }
  return dataUrl; // Return as is if already stripped or unknown format
};

export class GeminiService {
  private ai: GoogleGenAI;
  private chatSession: Chat | null = null;
  private modelName = 'gemini-2.5-flash';

  constructor() {
    // Use import.meta.env for Vite environment variables
    // VITE_API_KEY should be set in .env file
    const apiKey = import.meta.env.VITE_API_KEY || '';
    this.ai = new GoogleGenAI({ apiKey });
  }

  /**
   * Initializes or resets the chat session with the provided documents as context.
   */
  public async startChat(files: UploadedFile[], previousMessages: Message[] = []) {
    // Construct the initial system prompt and context
    const systemInstruction = `You are a Knowledge Base AI Agent. 
Your goal is to answer user questions strictly based on the provided context documents.
If the answer is not found in the documents, politely state that you cannot find the information in the knowledge base.
Be concise, professional, and helpful. Format your answers with Markdown.`;

    // We can inject files into the history as the first "User" message to prime the context.
    // This is a common pattern for RAG-lite in the browser.
    const history: Content[] = [];

    if (files.length > 0) {
      const fileParts: Part[] = files.map(file => {
        if (file.isText) {
          return {
            text: `[Document: ${file.name}]\n${file.content}\n[End Document]`
          };
        } else {
          // For PDFs/Images
          return {
            inlineData: {
              mimeType: file.type,
              data: extractBase64Data(file.content)
            }
          };
        }
      });

      // Add an instruction text part
      fileParts.push({ text: "Here are the knowledge base documents for our session. Please analyze them and wait for my questions." });

      history.push({
        role: 'user',
        parts: fileParts
      });

      history.push({
        role: 'model',
        parts: [{ text: `I have analyzed the ${files.length} document(s). I am ready to answer your questions regarding them.` }]
      });
    }

    // Append existing conversation history if any (mapped to SDK format)
    previousMessages.forEach(msg => {
      history.push({
        role: msg.role,
        parts: [{ text: msg.content }]
      });
    });

    this.chatSession = this.ai.chats.create({
      model: this.modelName,
      config: {
        systemInstruction,
        temperature: 0.4, // Lower temperature for more factual answers
      },
      history
    });
  }

  public async sendMessage(message: string): Promise<string> {
    if (!this.chatSession) {
      throw new Error("Chat session not initialized. Please upload documents or start a chat.");
    }

    try {
      const result = await this.chatSession.sendMessage({
        message
      });
      return result.text || '';
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw error;
    }
  }
}

export const geminiService = new GeminiService();