import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon, X } from 'lucide-react';

interface ImageUploadProps {
  onImageSelected: (base64: string, mimeType: string) => void;
  onClear: () => void;
  selectedImage: string | null;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ onImageSelected, onClear, selectedImage }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          onImageSelected(e.target.result as string, file.type);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const triggerInput = () => {
    fileInputRef.current?.click();
  };

  if (selectedImage) {
    return (
      <div className="relative group w-full h-full min-h-[300px] bg-slate-800 rounded-xl overflow-hidden border-2 border-slate-700 shadow-xl">
        <img 
          src={selectedImage} 
          alt="Original Upload" 
          className="w-full h-full object-contain bg-slate-900/50"
        />
        <button 
          onClick={onClear}
          className="absolute top-4 right-4 p-2 bg-red-500/80 hover:bg-red-600 text-white rounded-full transition-colors backdrop-blur-sm"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-slate-900 to-transparent">
            <span className="text-sm font-medium text-slate-300 ml-2">Original Character</span>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`w-full h-full min-h-[300px] flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-xl transition-all cursor-pointer bg-slate-800/50 ${dragActive ? 'border-amber-500 bg-slate-800/80' : 'border-slate-600 hover:border-slate-500 hover:bg-slate-800/70'}`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={triggerInput}
    >
      <input 
        ref={fileInputRef}
        type="file" 
        className="hidden" 
        accept="image/*"
        onChange={handleChange}
      />
      <div className="w-16 h-16 mb-4 rounded-full bg-slate-700 flex items-center justify-center text-amber-500">
        <Upload className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-semibold text-slate-200 mb-2">Upload Screenshot</h3>
      <p className="text-slate-400 text-center max-w-xs">
        Click or drag & drop your SROM character screenshot here.
      </p>
      <p className="text-xs text-slate-500 mt-4">JPG, PNG, WebP supported</p>
    </div>
  );
};
