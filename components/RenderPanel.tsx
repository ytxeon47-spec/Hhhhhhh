import React from 'react';
import { useStore } from '../store';
import { Play, Square, X, Image as ImageIcon, Film, Shuffle, Download, FileJson, Check, Ratio } from 'lucide-react';
import { THEME_COLORS } from '../constants';
import { AspectRatio, RenderFormat, RenderMode } from '../types';

export const RenderPanel: React.FC = () => {
    const renderState = useStore(s => s.renderState);
    const toggleRenderPanel = useStore(s => s.toggleRenderPanel);
    const setRenderMode = useStore(s => s.setRenderMode);
    const setRenderFormat = useStore(s => s.setRenderFormat);
    const setRenderAspectRatio = useStore(s => s.setRenderAspectRatio);
    const startRender = useStore(s => s.startRender);
    const cancelRender = useStore(s => s.cancelRender);
    const settings = useStore(s => s.settings);
    const totalFrames = useStore(s => s.totalFrames);
    const metadata = useStore(s => s.metadata);

    const theme = THEME_COLORS[settings.theme] || THEME_COLORS.dark;
    
    if (!renderState.isOpen) return null;

    const latestResult = renderState.results.length > 0 ? renderState.results[0] : null;

    const downloadImage = (dataUrl: string, index: number) => {
        const ext = dataUrl.includes('image/jpeg') ? 'jpg' : 'png';
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = `FrameForge_${metadata.name}_${index}.${ext}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const downloadSourceData = () => {
        if (!latestResult) return;
        const sourceData = {
            project: metadata.name,
            timestamp: latestResult.timestamp,
            mode: latestResult.mode,
            frames: latestResult.data, // Base64 strings
            metadata: latestResult.metadata
        };
        const blob = new Blob([JSON.stringify(sourceData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `FrameForge_Source_${latestResult.id.slice(0, 8)}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="absolute top-14 right-4 z-40 w-80 rounded-xl border shadow-2xl backdrop-blur-md overflow-hidden flex flex-col animate-fade-in max-h-[85vh] overflow-y-auto custom-scrollbar"
             style={{ backgroundColor: theme.panel, borderColor: theme.border, color: theme.text }}>
            
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: theme.border }}>
                <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${renderState.isRendering ? 'bg-red-500 animate-pulse' : 'bg-gray-500'}`}></div>
                    <span className="font-bold text-sm uppercase tracking-wider">Render Engine</span>
                </div>
                <button onClick={() => toggleRenderPanel(false)} className="opacity-50 hover:opacity-100">
                    <X size={16} />
                </button>
            </div>

            {/* Content */}
            <div className="p-4 space-y-6">
                
                {/* Mode Selection */}
                <div>
                    <div className="text-[10px] font-bold uppercase text-gray-500 mb-2">Render Mode</div>
                    <div className="grid grid-cols-3 gap-2">
                        {[
                            { id: 'animation', icon: Film, label: 'Anim' },
                            { id: 'still', icon: ImageIcon, label: 'Frame' },
                            { id: 'random', icon: Shuffle, label: 'Rand' },
                        ].map(m => (
                            <button
                                key={m.id}
                                onClick={() => setRenderMode(m.id as RenderMode)}
                                disabled={renderState.isRendering}
                                className={`flex flex-col items-center justify-center p-3 rounded-lg border transition-all ${renderState.mode === m.id ? 'bg-blue-500/20 border-blue-500 text-blue-400' : 'border-transparent bg-white/5 hover:bg-white/10'}`}
                            >
                                <m.icon size={20} className="mb-1" />
                                <span className="text-[10px] uppercase font-bold">{m.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Output Settings */}
                <div className="grid grid-cols-2 gap-4">
                     <div>
                        <div className="text-[10px] font-bold uppercase text-gray-500 mb-2">Format</div>
                        <div className="flex bg-black/20 rounded-lg p-1 border border-white/5">
                            {(['png', 'jpg'] as RenderFormat[]).map(f => (
                                <button
                                    key={f}
                                    onClick={() => setRenderFormat(f)}
                                    disabled={renderState.isRendering}
                                    className={`flex-1 text-xs py-1.5 rounded uppercase font-bold transition-all ${renderState.format === f ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-gray-300'}`}
                                >
                                    {f}
                                </button>
                            ))}
                        </div>
                     </div>
                     <div>
                        <div className="text-[10px] font-bold uppercase text-gray-500 mb-2">Ratio</div>
                        <div className="relative">
                            <select 
                                value={renderState.aspectRatio}
                                onChange={(e) => setRenderAspectRatio(e.target.value as AspectRatio)}
                                disabled={renderState.isRendering}
                                className="w-full bg-black/20 border border-white/5 rounded-lg px-3 py-1.5 text-xs font-bold uppercase outline-none appearance-none hover:bg-white/5 transition-colors cursor-pointer"
                            >
                                <option value="16:9">16:9 (Wide)</option>
                                <option value="1:1">1:1 (Square)</option>
                                <option value="4:5">4:5 (Portrait)</option>
                            </select>
                            <Ratio size={12} className="absolute right-3 top-1/2 -translate-y-1/2 opacity-50 pointer-events-none" />
                        </div>
                     </div>
                </div>

                {/* Progress / Status */}
                <div className="bg-black/30 rounded-lg p-4 border border-white/5 relative overflow-hidden">
                    {renderState.isRendering ? (
                        <div className="space-y-2 relative z-10">
                            <div className="flex justify-between text-xs font-mono">
                                <span className="text-blue-400 animate-pulse">RENDERING SCENE...</span>
                                <span>{renderState.currentRenderFrame} / {renderState.mode === 'animation' ? totalFrames : '-'}</span>
                            </div>
                            <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                                <div className="h-full bg-blue-500 transition-all duration-300" style={{ width: `${renderState.progress}%` }}></div>
                            </div>
                            <div className="text-[10px] text-center text-gray-500 pt-1">Please do not switch tabs</div>
                        </div>
                    ) : (
                         <div className="text-center py-2 relative z-10">
                             <div className="text-xs font-bold text-gray-500 uppercase mb-1">Ready to Render</div>
                             <div className="text-[10px] text-gray-600">Overlays hidden automatically</div>
                         </div>
                    )}
                </div>

                {/* Actions */}
                <div className="flex space-x-2">
                    {!renderState.isRendering ? (
                        <button 
                            onClick={startRender}
                            className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold text-sm flex items-center justify-center shadow-lg transition-all active:scale-95"
                        >
                            <Play size={16} className="mr-2" /> Start Render
                        </button>
                    ) : (
                        <button 
                            onClick={cancelRender}
                            className="flex-1 py-3 bg-red-900/50 hover:bg-red-900 text-red-200 border border-red-800 rounded-lg font-bold text-sm flex items-center justify-center transition-all active:scale-95"
                        >
                            <Square size={16} className="mr-2 fill-current" /> Cancel
                        </button>
                    )}
                </div>

                {/* Results Preview */}
                {!renderState.isRendering && latestResult && (
                    <div className="border-t pt-4 animate-fade-in" style={{ borderColor: theme.border }}>
                        <div className="flex justify-between items-center mb-3">
                            <span className="text-xs font-bold uppercase text-green-500 flex items-center"><Check size={12} className="mr-1" /> Complete</span>
                            <span className="text-[10px] text-gray-500">{new Date(latestResult.timestamp).toLocaleTimeString()}</span>
                        </div>
                        
                        <div className="relative aspect-video bg-black rounded-lg overflow-hidden border border-white/10 mb-3 group">
                            {latestResult.data.length > 0 && (
                                <img src={latestResult.data[0]} alt="Render" className="w-full h-full object-contain" />
                            )}
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center flex-col space-y-2">
                                <span className="text-xs font-mono">{latestResult.data.length} Frames</span>
                                <span className="text-[10px] text-gray-400 uppercase">{latestResult.mode} • {latestResult.data[0].includes('image/jpeg') ? 'JPG' : 'PNG'}</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <button 
                                onClick={() => downloadImage(latestResult.data[0], 0)}
                                className="py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs flex items-center justify-center border border-white/5 hover:border-white/20 transition-all"
                            >
                                <Download size={12} className="mr-2" /> Save {latestResult.mode === 'animation' ? 'First Frame' : 'Image'}
                            </button>
                            <button 
                                onClick={downloadSourceData}
                                className="py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs flex items-center justify-center border border-white/5 hover:border-white/20 transition-all"
                            >
                                <FileJson size={12} className="mr-2" /> Save Package
                            </button>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};