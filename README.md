Knowledge Base AI Agent

Overview
The Knowledge Base AI Agent is an intelligent document-analysis assistant that can read PDFs, text files, markdown, images, and structured documents. It answers user questions strictly based on the uploaded files, making it suitable for HR documentation, SOPs, onboarding manuals, and internal knowledge systems.
This agent uses Google Gemini 2.5 Flash and runs fully in the browser without a backend server.

Features
Document Upload
Supports: PDF,Text (.txt),Markdown (.md),JSON,CSV,Images (PNG, JPG)

Smart Context Understanding:
Automatically extracts content and builds context for the chat session.

Chat Interface:
User can ask questions and the agent answers based only on the uploaded documents.

Secure
All processing happens in the browser — no backend server. API key stays on client-side.

UI Built using:
React
Tailwind CSS
Lucide Icons

Tech Stack
Frontend:
React
TypeScript
TailwindCSS

AI API:
Google Gemini 2.5 Flash
@google/genai SDK

Other libraries:
lucide-react
react-markdown

APIs Used
Google Gemini API
Used for chat, context-building, document interpretation, and answering queries.

Setup & Run Instructions
1️. Install Node.js (if not installed)
   Download from
   https://nodejs.org

2️. Clone the Repository
  git clone https://github.com/<your-username>/Knowledge-agent-AI.git
  cd Knowledge-agent-AI

3️. Install Dependencies
   npm install

4️. Create a .env File
   Inside project root:
   API_KEY=your_gemini_api_key

5️. Run the Project
   npm run dev

App runs on:
http://localhost:5173

Architecture
Browser App → Gemini API → Conversational Chat Session + Inline Document Context

File Handling
Text files read using FileReader.readAsText()
PDFs/Images read using readAsDataURL()
Base64 extracted for inlineData upload

Potential Improvements
Add a vector DB (Pinecone/Chroma) for persistent memory
Implement document chunking + embeddings (full RAG)
Role-based access control for enterprise use
Store chat sessions to a backend (Firebase/Supabase)
Multi-user cloud deployment
Full-text search inside uploaded documents
Add voice input + voice responses

Offline mode using local models

