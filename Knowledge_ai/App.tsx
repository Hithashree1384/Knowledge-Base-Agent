import React, { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatInterface } from './components/chatInterface';
import { FileUploader } from './components/FileUpload';
import { AppState, AppView, UploadedFile, Message } from './types';
import { geminiService } from './services/gemini';
import { Layers } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    files: [],
    messages: [],
    currentView: AppView.DASHBOARD,
    isThinking: false,
    apiKey: import.meta.env.VITE_API_KEY || null
  });

  const handleFilesAdded = useCallback((newFiles: UploadedFile[]) => {
    setState(prev => ({
      ...prev,
      files: [...prev.files, ...newFiles],
      currentView: AppView.DASHBOARD // Stay on dashboard to see files
    }));
  }, []);

  const handleRemoveFile = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      files: prev.files.filter(f => f.id !== id)
    }));
  }, []);

  const handleChangeView = (view: AppView) => {
    setState(prev => ({ ...prev, currentView: view }));
  };

  // Re-initialize chat whenever files change (simple approach for this demo)
  // In a real app, we might append context, but resetting ensures consistency with the prompt.
  const [chatInitialized, setChatInitialized] = useState(false);

  useEffect(() => {
    // If we have files and haven't initialized the chat for this set of files, do it.
    // Or if files changed.
    if (state.files.length > 0) {
      const initChat = async () => {
        try {
          // Reset chat with new files context
          await geminiService.startChat(state.files);
          setChatInitialized(true);
        } catch (e) {
          console.error("Failed to init chat", e);
        }
      };
      initChat();
    } else {
      setChatInitialized(false);
    }
  }, [state.files]);

  const handleSendMessage = async (text: string) => {
    const newUserMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: Date.now()
    };

    setState(prev => ({
      ...prev,
      messages: [...prev.messages, newUserMsg],
      isThinking: true
    }));

    try {
      if (!chatInitialized) {
         // Should have been initialized by effect, but double check
         await geminiService.startChat(state.files);
      }

      const responseText = await geminiService.sendMessage(text);

      const newModelMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: responseText,
        timestamp: Date.now()
      };

      setState(prev => ({
        ...prev,
        messages: [...prev.messages, newModelMsg],
        isThinking: false
      }));

    } catch (error) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: "I encountered an error connecting to the Knowledge Base. Please try again.",
        timestamp: Date.now(),
        isError: true
      };
      setState(prev => ({
        ...prev,
        messages: [...prev.messages, errorMsg],
        isThinking: false
      }));
    }
  };

  const renderContent = () => {
    switch (state.currentView) {
      case AppView.DASHBOARD:
        return (
          <div className="p-8 max-w-5xl mx-auto w-full">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-slate-800 mb-2">Document Management</h2>
              <p className="text-slate-600">Upload your knowledge base files here. The AI agent will read them to answer your questions.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
               <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center text-center">
                 <div className="bg-blue-100 p-3 rounded-full mb-3 text-blue-600 font-bold text-xl">
                   {state.files.length}
                 </div>
                 <h3 className="font-semibold text-slate-800">Active Documents</h3>
                 <p className="text-sm text-slate-500 mt-1">Ready for querying</p>
               </div>
               
               <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center text-center">
                 <div className="bg-emerald-100 p-3 rounded-full mb-3 text-emerald-600 font-bold text-xl">
                   Gemini 2.5
                 </div>
                 <h3 className="font-semibold text-slate-800">AI Model</h3>
                 <p className="text-sm text-slate-500 mt-1">Flash/Pro (Context Aware)</p>
               </div>
               
               <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center text-center">
                 <div className="bg-purple-100 p-3 rounded-full mb-3 text-purple-600 font-bold text-xl">
                    <Layers className="w-5 h-5" />
                 </div>
                 <h3 className="font-semibold text-slate-800">RAG Engine</h3>
                 <p className="text-sm text-slate-500 mt-1">In-Memory Vector Context</p>
               </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
               <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                 <h3 className="font-semibold text-slate-700">Upload Documents</h3>
               </div>
               <div className="p-6">
                 <FileUploader onFilesAdded={handleFilesAdded} />
               </div>
            </div>

            {state.files.length > 0 && (
              <div className="mt-8 flex justify-end">
                <button 
                  onClick={() => handleChangeView(AppView.CHAT)}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-lg font-medium px-8 py-3 rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center gap-2"
                >
                   Start Chatting 
                   <span className="text-white/70 text-sm">→</span>
                </button>
              </div>
            )}
          </div>
        );
      
      case AppView.CHAT:
        return (
          <ChatInterface 
            messages={state.messages}
            isThinking={state.isThinking}
            onSendMessage={handleSendMessage}
            files={state.files}
          />
        );
      
      default:
        return <div>View not implemented</div>;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar 
        files={state.files} 
        onRemoveFile={handleRemoveFile} 
        currentView={state.currentView}
        onChangeView={handleChangeView}
        onAddNew={() => handleChangeView(AppView.DASHBOARD)}
      />
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
         {renderContent()}
      </main>
    </div>
  );
};

export default App;