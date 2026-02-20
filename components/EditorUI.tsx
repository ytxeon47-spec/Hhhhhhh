import React, { useEffect, useState } from 'react';
import { SceneViewport } from './SceneViewport';
import { Timeline } from './Timeline';
import { Sidebar } from './Sidebar';
import { Toolbar } from './Toolbar';
import { useStore } from '../store';
import { ArrowLeft, Save, FileText, ChevronDown, CheckCircle, Menu, Layers, Film } from 'lucide-react';
import { ConfirmDialog } from './ConfirmDialog';
import { THEME_COLORS, TRANSLATIONS } from '../constants';
import { RenderPanel } from './RenderPanel';

export const EditorUI: React.FC = () => {
    const setScreen = useStore(s => s.setScreen);
    const isDirty = useStore(s => s.isDirty);
    const saveProject = useStore(s => s.saveProject);
    const metadata = useStore(s => s.metadata);
    const settings = useStore(s => s.settings);
    const checkAutosave = useStore(s => s.checkAutosave);
    const toggleRenderPanel = useStore(s => s.toggleRenderPanel);
    const renderState = useStore(s => s.renderState);

    const [showExitPrompt, setShowExitPrompt] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Force Mobile Logic: Always true as per requirements
    const isMobile = true;

    // Fallback in case settings aren't fully loaded yet
    const theme = settings?.theme ? (THEME_COLORS[settings.theme] || THEME_COLORS.dark) : THEME_COLORS.dark;
    const t = settings?.language ? (TRANSLATIONS[settings.language] || TRANSLATIONS.en) : TRANSLATIONS.en;

    useEffect(() => {
        const interval = setInterval(() => {
            checkAutosave();
        }, (settings?.autosaveInterval || 60) * 1000);
        return () => clearInterval(interval);
    }, [checkAutosave, settings?.autosaveInterval]);

    const handleExit = () => {
        if (isDirty) {
            setShowExitPrompt(true);
        } else {
            setScreen('start');
        }
    };

    return (
        <div className="flex flex-col h-screen w-screen overflow-hidden font-sans transition-colors duration-300 select-none"
             style={{ backgroundColor: theme.bg, color: theme.text }}>
            
            {/* Top Menu Bar */}
            <div className={`border-b flex items-center px-4 select-none justify-between z-30 shadow-sm ${isMobile ? 'h-14' : 'h-9'}`}
                 style={{ backgroundColor: theme.panel, borderColor: theme.border }}>
                <div className="flex items-center space-x-6">
                    <button onClick={handleExit} className="hover:opacity-70 transition-opacity p-2" title="Back to Menu">
                        <ArrowLeft size={isMobile ? 24 : 16} />
                    </button>
                </div>

                <div className="font-bold text-xs tracking-wider opacity-80 uppercase truncate max-w-[150px] md:max-w-xs">
                    {metadata?.name || 'Untitled'} {isDirty ? '•' : ''}
                </div>

                <div className="flex items-center space-x-4">
                    <button 
                         onClick={() => toggleRenderPanel(!renderState.isOpen)}
                         className={`p-2 rounded bg-red-900/30 text-red-400 hover:bg-red-900/50 hover:text-red-200 transition-colors border border-red-900/20 ${renderState.isOpen ? 'bg-red-900/50 text-white' : ''}`}
                         title="Render"
                    >
                        <Film size={20} />
                    </button>

                    <button 
                        onClick={() => saveProject()} 
                        className={`text-[10px] font-bold uppercase flex items-center px-3 py-2 rounded border transition-colors 
                        ${isDirty ? 'bg-blue-600 border-blue-600 text-white' : 'border-transparent opacity-60 hover:opacity-100 hover:bg-gray-500/10'}`}
                    >
                        <Save size={isMobile ? 18 : 12} className="mr-1" /> {t.save}
                    </button>
                    
                    <button 
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="p-2 rounded bg-gray-800 text-white hover:bg-gray-700"
                    >
                        <Layers size={20} />
                    </button>
                </div>
            </div>

            {/* Main Workspace */}
            <div className="flex-1 overflow-hidden flex flex-row relative">
                <Toolbar />

                <div className="flex-1 relative flex flex-col min-w-0">
                    <div className="flex-1 relative bg-black">
                        <SceneViewport />
                        <RenderPanel />
                        
                         {/* Viewport Overlay */}
                        <div className="absolute top-4 left-4 pointer-events-none opacity-50">
                            <h3 className="text-white font-black text-2xl uppercase select-none tracking-tighter opacity-30">FrameForge</h3>
                        </div>
                    </div>
                    
                    {/* Bottom Timeline */}
                    <div className={`${isMobile ? 'h-32' : 'h-64'} border-t z-20 shadow-[-5px_0_15px_rgba(0,0,0,0.1)]`} style={{ borderColor: theme.border }}>
                        <Timeline />
                    </div>
                </div>

                {/* Sidebar - Always conditional overlay in mobile layout */}
                <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
                
                {/* Mobile Backdrop */}
                {isSidebarOpen && (
                    <div className="absolute inset-0 bg-black/50 z-10" onClick={() => setIsSidebarOpen(false)} />
                )}
            </div>

            <ConfirmDialog 
                isOpen={showExitPrompt}
                title={t.confirmTitle}
                message={t.confirmMsg}
                onConfirm={() => {
                    saveProject();
                    setScreen('start');
                }}
                onCancel={() => setShowExitPrompt(false)}
                onAlt={() => setScreen('start')}
                altText={t.confirmNo}
            />
        </div>
    );
};