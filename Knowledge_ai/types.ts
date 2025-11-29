export interface UploadedFile {
  id: string;
  name: string;
  type: string;
  size: number;
  content: string; // Base64 string for PDFs/Images, or raw text for text files
  isText: boolean;
  status: 'processing' | 'ready' | 'error';
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  isError?: boolean;
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  CHAT = 'CHAT',
  SETTINGS = 'SETTINGS'
}

export interface AppState {
  files: UploadedFile[];
  messages: Message[];
  currentView: AppView;
  isThinking: boolean;
  apiKey: string | null;
}