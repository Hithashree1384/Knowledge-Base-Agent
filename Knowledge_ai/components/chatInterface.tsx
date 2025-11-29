import React, { useState, useRef, useEffect } from 'react';
import { Message, UploadedFile } from '../types';
import { MessageBubble } from './Messagebox';
import { Send, Loader2 } from 'lucide-react';

interface ChatInterfaceProps {
  messages: Message[];
  isThinking: boolean;
  onSendMessage: (text: string) => void;
  files: UploadedFile[];
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
  messages, 
  isThinking, 
  onSendMessage,
  files
}) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isThinking) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as React.FormEvent);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative">
      {/* Header */}
      <div className="h-16 border-b border-slate-200 bg-white/80 backdrop-blur-sm px-6 flex items-center justify-between sticky top-0 z-10">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">Knowledge Assistant</h2>
          <p className="text-xs text-slate-500">
            {files.length > 0 ? `Answering from ${files.length} document(s)` : 'Waiting for documents...'}
          </p>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400">
            <div className="bg-slate-100 p-6 rounded-full mb-4">
              <Loader2 className="w-12 h-12 text-slate-300" />
            </div>
            <p className="text-lg font-medium text-slate-600">How can I help you today?</p>
            <p className="text-sm max-w-md text-center mt-2">
              Ask me about the documents you've uploaded. I can summarize policies, find specific details, or explain complex procedures.
            </p>
          </div>
        ) : (
          messages.map(msg => (
            <MessageBubble key={msg.id} message={msg} />
          ))
        )}
        
        {isThinking && (
          <div className="flex w-full justify-start mb-6 animate-pulse">
            <div className="flex max-w-[75%] gap-4">
              <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center">
                <Loader2 className="w-5 h-5 text-white animate-spin" />
              </div>
              <div className="flex items-center gap-1 bg-white px-4 py-3 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-200">
        <form onSubmit={handleSubmit} className="relative max-w-4xl mx-auto flex items-end gap-2">
           <div className="relative flex-1">
             <textarea
               value={input}
               onChange={(e) => setInput(e.target.value)}
               onKeyDown={handleKeyDown}
               placeholder={files.length === 0 ? "Upload documents to start chatting..." : "Ask a question about your documents..."}
               disabled={files.length === 0 || isThinking}
               className="w-full bg-slate-50 border border-slate-300 text-slate-800 placeholder:text-slate-400 rounded-xl py-3 pl-4 pr-12 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 resize-none min-h-[52px] max-h-32 transition-all disabled:opacity-60 disabled:cursor-not-allowed shadow-inner"
               rows={1}
               style={{ minHeight: '52px' }}
             />
             <div className="absolute right-3 bottom-3 text-xs text-slate-400">
               Enter to send
             </div>
           </div>
           
           <button 
             type="submit" 
             disabled={!input.trim() || isThinking || files.length === 0}
             className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white p-3.5 rounded-xl shadow-lg shadow-blue-600/20 transition-all active:scale-95 flex-shrink-0"
           >
             <Send className="w-5 h-5" />
           </button>
        </form>
        {files.length === 0 && (
          <p className="text-center text-xs text-amber-600 mt-2 font-medium flex items-center justify-center gap-1">
            <AlertCircle className="w-3 h-3" />
            Please upload documents from the sidebar to activate the chat.
          </p>
        )}
      </div>
    </div>
  );
};

// Missing icon import for AlertCircle above, handled by generic import
import { AlertCircle } from 'lucide-react';