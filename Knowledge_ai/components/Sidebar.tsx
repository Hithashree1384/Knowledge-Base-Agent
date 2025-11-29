import React from 'react';
import { UploadedFile, AppView } from '../types';
import { FileText, File, Trash2, Database, MessageSquare, Settings, Plus } from 'lucide-react';

interface SidebarProps {
  files: UploadedFile[];
  onRemoveFile: (id: string) => void;
  currentView: AppView;
  onChangeView: (view: AppView) => void;
  onAddNew: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  files, 
  onRemoveFile, 
  currentView, 
  onChangeView,
  onAddNew
}) => {
  const totalSize = files.reduce((acc, f) => acc + f.size, 0);
  const formattedSize = (totalSize / 1024 / 1024).toFixed(2) + ' MB';

  return (
    <div className="w-72 bg-slate-900 text-slate-300 flex flex-col h-screen border-r border-slate-800">
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-3 mb-1">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Database className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">KnowledgeBase</h1>
        </div>
        <p className="text-xs text-slate-500 pl-1">Powered by Gemini 2.5</p>
      </div>

      <div className="p-4">
        <button 
          onClick={onAddNew}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-900/20"
        >
          <Plus className="w-4 h-4" />
          Add Documents
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4">
        <div className="mb-6">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 pl-2">Navigation</h3>
          <nav className="space-y-1">
            <button 
              onClick={() => onChangeView(AppView.CHAT)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${currentView === AppView.CHAT ? 'bg-slate-800 text-white' : 'hover:bg-slate-800/50'}`}
            >
              <MessageSquare className="w-4 h-4" />
              Chat
            </button>
            <button 
               onClick={() => onChangeView(AppView.DASHBOARD)}
               className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${currentView === AppView.DASHBOARD ? 'bg-slate-800 text-white' : 'hover:bg-slate-800/50'}`}
            >
              <Database className="w-4 h-4" />
              Documents
            </button>
          </nav>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3 px-2">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Files</h3>
            <span className="text-xs text-slate-600">{files.length}</span>
          </div>
          
          <div className="space-y-2">
            {files.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed border-slate-800 rounded-lg">
                <p className="text-xs text-slate-600">No documents indexed</p>
              </div>
            ) : (
              files.map(file => (
                <div key={file.id} className="group flex items-center justify-between bg-slate-800/40 hover:bg-slate-800 p-2.5 rounded-lg border border-transparent hover:border-slate-700 transition-all">
                  <div className="flex items-center gap-3 overflow-hidden">
                    {file.isText ? <FileText className="w-4 h-4 text-blue-400 shrink-0" /> : <File className="w-4 h-4 text-orange-400 shrink-0" />}
                    <div className="truncate">
                      <p className="text-sm text-slate-200 truncate">{file.name}</p>
                      <p className="text-[10px] text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); onRemoveFile(file.id); }}
                    className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/20 hover:text-red-400 rounded transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-slate-800 bg-slate-900">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>Total Context</span>
          <span>{formattedSize}</span>
        </div>
        <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
          <div 
            className="bg-blue-600 h-full rounded-full" 
            style={{ width: `${Math.min((totalSize / (10 * 1024 * 1024)) * 100, 100)}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};