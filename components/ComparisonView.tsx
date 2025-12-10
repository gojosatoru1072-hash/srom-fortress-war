import React from 'react';
import { Download, Loader2, ArrowRight } from 'lucide-react';

interface ComparisonViewProps {
  originalImage: string | null;
  generatedImage: string | null;
  isLoading: boolean;
  error: string | null;
}

export const ComparisonView: React.FC<ComparisonViewProps> = ({ 
  originalImage, 
  generatedImage, 
  isLoading, 
  error 
}) => {

  if (!originalImage && !isLoading && !generatedImage) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-slate-500 p-8 border-2 border-slate-800 rounded-xl border-dashed">
        <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
           <ArrowRight className="w-6 h-6 opacity-50" />
        </div>
        <p>Enhancement result will appear here</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[300px] bg-slate-900/50 rounded-xl border border-slate-700 animate-pulse">
        <Loader2 className="w-12 h-12 text-amber-500 animate-spin mb-4" />
        <h3 className="text-xl font-fantasy text-amber-500">Forging Artifact...</h3>
        <p className="text-slate-400 mt-2">The AI is reimagining your character.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[300px] bg-red-900/20 rounded-xl border border-red-800 p-6 text-center">
        <h3 className="text-xl font-bold text-red-400 mb-2">Generation Failed</h3>
        <p className="text-slate-300">{error}</p>
      </div>
    );
  }

  if (generatedImage) {
    return (
      <div className="relative group w-full h-full min-h-[300px] bg-slate-800 rounded-xl overflow-hidden border-2 border-amber-500/50 shadow-xl shadow-amber-900/20">
        <img 
          src={generatedImage} 
          alt="Enhanced Character" 
          className="w-full h-full object-contain bg-slate-900/50"
        />
        <div className="absolute top-4 right-4 flex gap-2">
            <a 
              href={generatedImage} 
              download={`srom-enhanced-${Date.now()}.png`}
              className="p-2 bg-amber-500 hover:bg-amber-600 text-slate-900 rounded-full transition-colors shadow-lg font-bold"
              title="Download"
            >
            <Download className="w-5 h-5" />
            </a>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-amber-900/90 to-transparent">
            <span className="text-sm font-bold text-amber-100 ml-2 font-fantasy tracking-wide">Enhanced Masterpiece</span>
        </div>
      </div>
    );
  }

  return null;
};
