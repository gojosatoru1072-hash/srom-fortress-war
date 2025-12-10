import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { ImageUpload } from './components/ImageUpload';
import { ComparisonView } from './components/ComparisonView';
import { generateEditedImage } from './services/gemini';
import { Wand2, RefreshCw, Eraser, Settings2, Sparkles, Upload } from 'lucide-react';
import { AppMode } from './types';

const DEFAULT_SROM_PROMPT = `Use the uploaded character image as the ONLY character reference.
Extract the character cleanly and remove the original background entirely.
Do NOT alter or redesign the character. No deformation, no color change, no UI.

Smooth the character edges:
- Remove all jagged edges and aliasing.
- Clean natural outline, refined edges, preserve all armor details.
- Light denoise and subtle clarity enhancement.
- Add soft contact shadow under the feet.

🏰 BACKGROUND
Recreate THIS exact background layout (do not change any part of it):
TENT – CENTER (ABSOLUTE FIXED DESIGN)
- Large ancient Chinese military command tent
- Black–brown canvas with gold embroidered dragon patterns
- Curtain drapes in warm beige, soft folds, rope bindings on both sides
- Two vertical tent poles with top finials
- Tent must be big, dominant, perfectly centered

WATCHTOWERS – LEFT & RIGHT (SYMMETRY LOCKED)
- Two stone watchtowers
- Same height
- Same distance from the tent
- Same wooden balcony structure
- Same grey stone material
- Same roof with curved tiles
- Same banner style (red + gold emblem)
- Must be placed symmetrically, creating perfect left–right balance

GROUND
- Slightly dry yellowish battlefield grass
- NO props except:
+ Two fire braziers (one left, one right, equal distance)
+ Braziers with warm orange flames
- No crates, no fences, no random items, no clutter

BACKGROUND MOUNTAINS
- Wide mountain silhouette
- Misty, soft, desaturated
- Pale warm-beige mist
- Smooth gradient atmosphere
- Do NOT change these mountains → always keep them subtle & cinematic

🌫 ATMOSPHERE
- Warm sunset lighting
- Golden rim light behind the character
- Thin ground fog (very soft)
- Light smoke rising from each brazier (not exaggerated)
- Slight depth-of-field blur on background
- Character stays sharp & clean

✨ TEXT
Top center, large title:
CROSS-SERVER
FORTRESS WAR
- Two-line layout
- Gold engraved fantasy style
- Slight outer glow (5–8%)
- Centered perfectly
- No effects beyond glow

📐 COMPOSITION (LOCKED)
- 16:9 aspect ratio (strict)
- Character perfectly centered
- Tent behind character perfectly centered
- Watchtowers perfectly symmetrical
- Braziers perfectly symmetrical
- No camera tilt, no off-axis shift
- Cinematic, balanced, OCD-clean layout

🎨 STYLE
- Semi-realistic fantasy
- Ancient Chinese war aesthetic
- High detail but clean
- Warm–golden palette
- No modern objects
- No visual noise`;

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.ENHANCE);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [customPrompt, setCustomPrompt] = useState('');
  
  const resultRef = useRef<HTMLDivElement>(null);

  // Set default custom prompt when switching modes or init
  useEffect(() => {
    if (mode === AppMode.ENHANCE) {
      setCustomPrompt(DEFAULT_SROM_PROMPT);
    } else if (mode === AppMode.CUSTOM && (customPrompt === DEFAULT_SROM_PROMPT || !customPrompt)) {
      setCustomPrompt("Add a retro filter");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // Auto-scroll to result when generation starts
  useEffect(() => {
    if (isLoading && resultRef.current) {
        resultRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isLoading]);

  const handleImageSelect = (base64: string, mime: string) => {
    setOriginalImage(base64);
    setMimeType(mime);
    setGeneratedImage(null);
    setError(null);
  };

  const handleClear = () => {
    setOriginalImage(null);
    setGeneratedImage(null);
    setMimeType('');
    setError(null);
  };

  const handleGenerate = async () => {
    if (!originalImage || !customPrompt) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await generateEditedImage(originalImage, mimeType, customPrompt);
      setGeneratedImage(result);
    } catch (err: any) {
      setError(err.message || "Failed to generate image");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-200 selection:bg-amber-500/30">
      <Header />
      
      <main className="flex-grow p-4 md:p-6 w-full max-w-[1920px] mx-auto">
        
        {/* Main Grid: Left (Large) vs Right (Stacked) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)] min-h-[800px]">
            
            {/* LEFT COLUMN: ORIGINAL UPLOAD (Primary Stage) - Spans 8 columns */}
            <div className="lg:col-span-8 flex flex-col h-full">
                <div className="flex items-center gap-2 mb-2 px-1">
                    <div className="w-6 h-6 rounded bg-slate-700 flex items-center justify-center font-bold text-white text-sm">1</div>
                    <h2 className="text-lg font-fantasy text-slate-300 tracking-wide">Original Character</h2>
                </div>
                <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800 shadow-xl flex-grow flex flex-col overflow-hidden relative">
                     <ImageUpload 
                        onImageSelected={handleImageSelect}
                        selectedImage={originalImage}
                        onClear={handleClear}
                    />
                </div>
            </div>

            {/* RIGHT COLUMN: RESULT & CONTROLS - Spans 4 columns */}
            <div className="lg:col-span-4 flex flex-col gap-6 h-full overflow-y-auto">
                
                {/* 1. TOP RIGHT: Enhanced Result */}
                <div className="flex flex-col flex-1 min-h-[300px]" ref={resultRef}>
                    <div className="flex items-center justify-between gap-2 mb-2 px-1">
                        <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded bg-amber-600 flex items-center justify-center font-bold text-slate-900 text-sm">3</div>
                            <h2 className="text-lg font-fantasy text-amber-500 tracking-wide">Enhanced Result</h2>
                        </div>
                        {generatedImage && (
                        <button 
                            onClick={() => setGeneratedImage(null)}
                            className="text-slate-400 hover:text-white flex items-center gap-1 text-xs px-3 py-1 bg-slate-800 rounded-full border border-slate-700 hover:border-slate-500 transition-colors"
                        >
                            <Eraser className="w-3 h-3" /> Clear
                        </button>
                        )}
                    </div>
                    <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800 shadow-2xl flex-grow overflow-hidden relative">
                         <ComparisonView 
                            originalImage={originalImage}
                            generatedImage={generatedImage}
                            isLoading={isLoading}
                            error={error}
                        />
                    </div>
                </div>

                {/* 2. BOTTOM RIGHT: Configuration */}
                <div className="flex flex-col flex-1 min-h-[400px]">
                     <div className="flex items-center gap-2 mb-2 px-1">
                        <div className="w-6 h-6 rounded bg-slate-700 flex items-center justify-center font-bold text-white text-sm">2</div>
                        <h2 className="text-lg font-fantasy text-slate-300 tracking-wide">Configuration</h2>
                    </div>
                    
                    <div className="bg-slate-900/80 backdrop-blur-sm rounded-2xl border border-amber-900/30 shadow-xl p-5 flex flex-col gap-4 flex-grow">
                        
                        {/* Mode Toggles */}
                        <div className="flex gap-2 bg-slate-950 p-1 rounded-lg border border-slate-800">
                            <button 
                                onClick={() => setMode(AppMode.ENHANCE)}
                                className={`flex-1 flex items-center justify-center gap-2 py-2 px-2 rounded-md text-xs md:text-sm font-bold tracking-wide transition-all ${mode === AppMode.ENHANCE ? 'bg-amber-700 text-white shadow-lg shadow-amber-900/50' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
                            >
                                <Sparkles className="w-4 h-4" />
                                Fortress War
                            </button>
                            <button 
                                onClick={() => setMode(AppMode.CUSTOM)}
                                className={`flex-1 flex items-center justify-center gap-2 py-2 px-2 rounded-md text-xs md:text-sm font-bold tracking-wide transition-all ${mode === AppMode.CUSTOM ? 'bg-slate-700 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
                            >
                                <Settings2 className="w-4 h-4" />
                                Custom
                            </button>
                        </div>

                        {/* Prompt Input */}
                        <div className="relative flex-grow flex flex-col">
                            <label className="text-xs text-slate-500 mb-1 ml-1 font-semibold uppercase tracking-wider">Prompt Instructions</label>
                            <textarea 
                                value={customPrompt}
                                onChange={(e) => setCustomPrompt(e.target.value)}
                                className="w-full flex-grow bg-slate-950 border border-slate-700 rounded-xl p-3 text-sm text-slate-300 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none resize-none font-mono leading-relaxed shadow-inner"
                                placeholder="Describe how to change the image..."
                            />
                        </div>

                        {/* Action Button */}
                        <button 
                            onClick={handleGenerate}
                            disabled={!originalImage || isLoading || !customPrompt}
                            className={`w-full h-16 rounded-xl font-bold font-fantasy tracking-[0.1em] text-xl flex items-center justify-center gap-3 transition-all transform hover:scale-[1.02] active:scale-[0.98] border-2 shadow-lg
                            ${!originalImage || isLoading 
                                ? 'bg-slate-800 border-slate-700 text-slate-600 cursor-not-allowed' 
                                : 'bg-gradient-to-r from-amber-600 to-red-700 border-amber-500 text-white shadow-amber-900/40 hover:shadow-amber-500/20'
                            }`}
                        >
                            {isLoading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    <span className="text-base font-sans font-normal opacity-90">Forging...</span>
                                </>
                            ) : (
                                <>
                                    <Wand2 className="w-6 h-6" />
                                    <span>GENERATE</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>

            </div>
        </div>

      </main>
    </div>
  );
};

export default App;