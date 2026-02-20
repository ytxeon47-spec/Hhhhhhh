import React, { useState } from 'react';
import { useStore } from '../store';
import { Plus, FolderOpen, Settings, LogOut, Play, Zap } from 'lucide-react';
import { THEME_COLORS, TRANSLATIONS } from '../constants';

export const MainMenu: React.FC = () => {
    const createNewProject = useStore(s => s.createNewProject);
    const setScreen = useStore(s => s.setScreen);
    const projectList = useStore(s => s.projectList);
    const loadProject = useStore(s => s.loadProject);
    const settings = useStore(s => s.settings);

    const theme = THEME_COLORS[settings.theme] || THEME_COLORS.dark;
    const t = TRANSLATIONS[settings.language] || TRANSLATIONS.en;

    const lastProject = projectList.length > 0 
        ? [...projectList].sort((a, b) => b.lastModified - a.lastModified)[0] 
        : null;

    return (
        <div className="flex flex-col items-center justify-center h-full w-full font-sans transition-colors duration-300 relative overflow-hidden" 
             style={{ backgroundColor: theme.bg, color: theme.text }}>
            
            {/* Background Ambience */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full" />
            </div>

            <div className="mb-12 text-center animate-fade-in z-10">
                <h1 className="text-7xl font-black tracking-tighter mb-2 bg-gradient-to-br from-white to-gray-500 bg-clip-text text-transparent drop-shadow-2xl">
                    FrameForge
                </h1>
                <p className="text-xl font-light tracking-[0.2em] uppercase text-blue-400">Studio Edition</p>
            </div>

            <div className="w-80 space-y-4 animate-fade-in z-10" style={{ animationDelay: '0.1s' }}>
                
                <button 
                    onClick={() => createNewProject()}
                    className="w-full h-16 text-white rounded-2xl font-bold text-lg flex items-center justify-center shadow-2xl transition-all hover:scale-[1.02] hover:shadow-blue-900/20 ring-1 ring-white/10 group"
                    style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)' }}
                >
                    <Plus className="mr-3 group-hover:rotate-90 transition-transform" /> {t.newProject}
                </button>

                {lastProject && (
                    <button 
                        onClick={() => loadProject(lastProject.id)}
                        className="w-full h-14 rounded-2xl font-medium flex items-center justify-center border border-white/5 bg-white/5 backdrop-blur-sm transition-all hover:bg-white/10 hover:border-white/10"
                    >
                        <Play size={18} className="mr-3 fill-current opacity-70" /> 
                        <span className="truncate max-w-[200px]">{t.continue}: {lastProject.name}</span>
                    </button>
                )}

                <div className="grid grid-cols-2 gap-3">
                    <button 
                        onClick={() => setScreen('projects')}
                        className="h-14 rounded-2xl font-medium flex items-center justify-center border border-white/5 bg-white/5 hover:bg-white/10 transition-all"
                    >
                        <FolderOpen size={18} className="mr-2 opacity-70" /> {t.projects}
                    </button>

                    <button 
                        onClick={() => setScreen('settings')}
                        className="h-14 rounded-2xl font-medium flex items-center justify-center border border-white/5 bg-white/5 hover:bg-white/10 transition-all"
                    >
                        <Settings size={18} className="mr-2 opacity-70" /> {t.settings}
                    </button>
                </div>

                <div className="pt-8 mt-4 flex justify-center">
                    <button 
                        className="px-6 py-2 rounded-full hover:bg-red-500/10 hover:text-red-400 flex items-center justify-center transition-all text-sm opacity-50 hover:opacity-100"
                        onClick={() => window.location.reload()}
                    >
                        <LogOut size={14} className="mr-2" /> {t.exit}
                    </button>
                </div>
            </div>

            <div className="absolute bottom-6 right-6 text-right">
                <div className="text-sm font-bold text-white opacity-80">FrameForge Studio 3.1 <span className="text-blue-500 text-[10px] uppercase align-top ml-1">Beta</span></div>
                <div className="text-[10px] opacity-40">Created by Maksim</div>
            </div>
        </div>
    );
};