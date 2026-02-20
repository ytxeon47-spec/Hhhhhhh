import React, { useEffect } from 'react';
import { useStore } from '../store';
import { Play, Pause, SkipBack, SkipForward, Plus, Trash2, Key } from 'lucide-react';
import { FPS, THEME_COLORS, TRANSLATIONS } from '../constants';

export const Timeline: React.FC = () => {
  const currentFrame = useStore(s => s.currentFrame);
  const totalFrames = useStore(s => s.totalFrames);
  const isPlaying = useStore(s => s.isPlaying);
  const setFrame = useStore(s => s.setFrame);
  const setPlaying = useStore(s => s.setPlaying);
  const animationData = useStore(s => s.animationData);
  const selectedObjectId = useStore(s => s.selectedObjectId);
  const addKeyframe = useStore(s => s.addKeyframe);
  const deleteKeyframe = useStore(s => s.deleteKeyframe);
  const settings = useStore(s => s.settings);

  const theme = THEME_COLORS[settings.theme] || THEME_COLORS.dark;
  const isMobile = settings.uiMode === 'mobile';

  useEffect(() => {
    let interval: number;
    if (isPlaying) {
        interval = window.setInterval(() => {
            setFrame(currentFrame >= totalFrames ? 0 : currentFrame + 1);
        }, 1000 / FPS);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentFrame, totalFrames, setFrame]);

  const handleScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, x / rect.width));
    const frame = Math.round(pct * totalFrames);
    setFrame(frame);
  };

  const keyframes = selectedObjectId && animationData[selectedObjectId] 
    ? Object.keys(animationData[selectedObjectId]).map(Number) 
    : [];

  // Mobile sizing adjustments
  const buttonSize = isMobile ? 32 : 14;
  const controlHeight = isMobile ? 'h-16' : 'h-10'; // Increased height for mobile
  const scrubAreaHeight = 'flex-1';

  return (
    <div className="flex flex-col h-full transition-colors" style={{ backgroundColor: theme.panel }}>
      {/* Controls Bar */}
      <div className={`${controlHeight} flex items-center justify-between px-2 border-b`} style={{ borderColor: theme.border, backgroundColor: theme.panelHover }}>
        <div className="flex items-center space-x-2 md:space-x-4">
            <button onClick={() => setFrame(0)} className="p-3 rounded opacity-60 hover:opacity-100 transition-colors" style={{ color: theme.text }}><SkipBack size={buttonSize} /></button>
            <button 
                onClick={() => setPlaying(!isPlaying)} 
                className={`p-3 rounded transition-colors ${isPlaying ? 'bg-blue-500/20 text-blue-500' : 'opacity-60 hover:opacity-100'}`}
                style={{ color: isPlaying ? theme.accent : theme.text }}
            >
                {isPlaying ? <Pause size={buttonSize} fill="currentColor" /> : <Play size={buttonSize} fill="currentColor" />}
            </button>
            <button onClick={() => setFrame(totalFrames)} className="p-3 rounded opacity-60 hover:opacity-100 transition-colors" style={{ color: theme.text }}><SkipForward size={buttonSize} /></button>
            
            <div className="w-px h-6 mx-2 bg-white/10" />
            
            <div className="flex items-center border rounded px-2 py-1" style={{ backgroundColor: theme.inputBg, borderColor: theme.border }}>
                <input 
                    type="number" 
                    value={currentFrame} 
                    onChange={(e) => setFrame(parseInt(e.target.value))}
                    className="w-12 bg-transparent text-sm text-right outline-none font-mono font-bold" 
                    style={{ color: theme.accent }}
                />
                <span className="text-xs ml-1 font-mono opacity-50" style={{ color: theme.text }}>/ {totalFrames}</span>
            </div>
        </div>

        <div className="flex items-center space-x-3">
             <button 
                onClick={addKeyframe} 
                disabled={!selectedObjectId}
                className="flex items-center px-4 py-3 rounded text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-30 hover:shadow-sm"
                style={{ backgroundColor: theme.accent, color: '#fff' }}
            >
                <Key size={isMobile ? 18 : 12} className="mr-2"/> Key
            </button>
            <button 
                onClick={deleteKeyframe} 
                disabled={!selectedObjectId}
                className="p-3 hover:bg-red-500/10 text-gray-500 hover:text-red-500 disabled:opacity-30 rounded transition-colors"
            >
                <Trash2 size={isMobile ? 22 : 14} />
            </button>
        </div>
      </div>

      {/* Timeline Grid */}
      <div className={`${scrubAreaHeight} relative overflow-hidden select-none cursor-crosshair`} 
           style={{ backgroundColor: theme.bg }}
           onMouseDown={(e) => { if(e.buttons === 1) handleScrub(e); }} 
           onMouseMove={(e) => { if(e.buttons === 1) handleScrub(e); }}
           onClick={handleScrub} // Better touch response
           >
        
        {/* Rulers/Grid */}
        <div className="absolute inset-0 flex pointer-events-none">
            {Array.from({ length: 21 }).map((_, i) => (
                <div key={i} className={`flex-1 border-r h-full flex flex-col justify-end pb-1`} 
                     style={{ borderColor: i % 5 === 0 ? theme.border : `${theme.border}44` }}>
                    {i % 5 === 0 && <span className="text-[9px] ml-1 block opacity-50" style={{ color: theme.textMuted }}>{Math.round((i/20) * totalFrames)}</span>}
                </div>
            ))}
        </div>

        {/* Selected Bone Track Highlights */}
        <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 h-10 flex items-center">
            {keyframes.map(kf => (
                <div 
                    key={kf}
                    className={`absolute w-4 h-4 rotate-45 transform -translate-x-2 shadow-sm
                        ${kf === currentFrame ? 'scale-125 z-20' : 'z-10'} 
                        border cursor-pointer transition-all hover:scale-150`}
                    style={{ 
                        left: `${(kf / totalFrames) * 100}%`,
                        backgroundColor: kf === currentFrame ? '#fbbf24' : theme.accent,
                        borderColor: kf === currentFrame ? '#f59e0b' : theme.accentHover
                    }}
                />
            ))}
        </div>

        {/* Playhead */}
        <div 
            className="absolute top-0 bottom-0 w-0.5 pointer-events-none z-30 flex flex-col items-center bg-red-500 transition-transform duration-75"
            style={{ left: `${(currentFrame / totalFrames) * 100}%` }}
        >
            <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-red-500" />
        </div>
      </div>
    </div>
  );
};