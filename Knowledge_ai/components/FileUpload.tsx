import React, { useCallback } from 'react';
import { Upload, FileText, FileType, X } from 'lucide-react';
import { UploadedFile } from '../types';

interface FileUploaderProps {
  onFilesAdded: (files: UploadedFile[]) => void;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFilesAdded }) => {
  const processFile = (file: File): Promise<UploadedFile> => {
    return new Promise((resolve) => {
      const isText = file.type.startsWith('text/') || 
                     file.name.endsWith('.md') || 
                     file.name.endsWith('.json') ||
                     file.name.endsWith('.csv');
      
      const reader = new FileReader();

      reader.onload = (e) => {
        const content = e.target?.result as string;
        resolve({
          id: Math.random().toString(36).substring(7),
          name: file.name,
          type: file.type || 'application/octet-stream',
          size: file.size,
          content, // Will be text string or base64 data URL
          isText,
          status: 'ready'
        });
      };

      if (isText) {
        reader.readAsText(file);
      } else {
        reader.readAsDataURL(file);
      }
    });
  };

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const droppedFiles = Array.from(e.dataTransfer.files);
    if (droppedFiles.length === 0) return;

    // Filter for likely supported types (PDF, Text, Images)
    // Gemini supports PDF, text, images, video, audio.
    const validFiles = droppedFiles; // Accept all for now, let processing handle it

    const processed = await Promise.all(validFiles.map(processFile));
    onFilesAdded(processed);
  }, [onFilesAdded]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const processed = await Promise.all(files.map(processFile));
      onFilesAdded(processed);
    }
  };

  return (
    <div 
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:border-blue-500 hover:bg-blue-50 transition-colors cursor-pointer group"
    >
      <input 
        type="file" 
        multiple 
        className="hidden" 
        id="fileInput"
        onChange={handleFileInput}
        accept=".txt,.md,.json,.csv,.pdf,.png,.jpg,.jpeg"
      />
      <label htmlFor="fileInput" className="cursor-pointer flex flex-col items-center">
        <div className="bg-blue-100 p-4 rounded-full mb-4 group-hover:bg-blue-200 transition-colors">
          <Upload className="w-8 h-8 text-blue-600" />
        </div>
        <h3 className="text-lg font-semibold text-slate-700 mb-2">
          Click or Drag documents here
        </h3>
        <p className="text-sm text-slate-500 max-w-xs mx-auto">
          Support for PDF, TXT, MD, JSON, CSV. 
          <br/>
          <span className="text-xs opacity-75">(Files are processed securely in your browser session)</span>
        </p>
      </label>
    </div>
  );
};