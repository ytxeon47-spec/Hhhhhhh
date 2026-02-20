import React, { useEffect, useState } from 'react';
import { useStore } from './store';
import { MainMenu } from './components/MainMenu';
import { ProjectList } from './components/ProjectList';
import { SettingsMenu } from './components/SettingsMenu';
import { EditorUI } from './components/EditorUI';
import { Loader2 } from 'lucide-react';
import { THEME_COLORS, TRANSLATIONS } from './constants';

const App: React.FC = () => {
  const currentScreen = useStore(s => s.currentScreen);
  const loadSettings = useStore(s => s.loadSettings);
  const settings = useStore(s => s.settings);

  // Local state for startup sequence: loading -> info -> ready
  const [startupPhase, setStartupPhase] = useState<'loading' | 'info' | 'ready'>('loading');

  useEffect(() => {
    // Immediate background force to prevent white flash
    document.body.style.backgroundColor = '#050505';
    
    // Defer loading slightly to allow React to paint the initial frame
    requestAnimationFrame(() => {
        loadSettings();
        
        // Ensure minimum 2s loading time for stability and transition effects
        const timer = setTimeout(() => {
            // Using a double-RAF to ensure DOM is fully ready before switching phase
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    setStartupPhase('info');
                    
                    // Clear retry flag only after we have successfully reached this point
                    try {
                        sessionStorage.removeItem('frameforge_startup_retry');
                    } catch(e) {}
                    
                    console.log("RenderEnded: Viewport mounted successfully.");
                    try { console.timeEnd("EngineInit"); } catch(e) {}
                });
            });
        }, 2000);
        return () => clearTimeout(timer);
    });
  }, [loadSettings]);

  // Apply UI Scale
  useEffect(() => {
      if (settings?.uiScale) {
          // Standard base is usually 16px. Scaling this scales all rem units.
          document.documentElement.style.fontSize = `${settings.uiScale * 16}px`;
      }
  }, [settings?.uiScale]);

  const theme = settings?.theme ? (THEME_COLORS[settings.theme] || THEME_COLORS.dark) : THEME_COLORS.dark;
  const t = settings?.language ? (TRANSLATIONS[settings.language] || TRANSLATIONS.en) : TRANSLATIONS.en;

  // 1. Loading Screen
  if (startupPhase === 'loading') {
      return (
          <div style={{ backgroundColor: '#050505' }} className="flex flex-col items-center justify-center h-screen w-screen bg-[#050505] text-white transition-colors duration-500 fixed inset-0 z-[100]">
               <div className="animate-fade-in flex flex-col items-center">
                    <div className="w-16 h-16 mb-6 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center shadow-2xl shadow-blue-900/50">
                        <Loader2 className="animate-spin text-white" size={32} />
                    </div>
                    <h1 className="text-2xl font-black tracking-tight mb-2">FrameForge Studio</h1>
                    <div className="text-xs font-mono opacity-40">Version 3.1 Beta</div>
               </div>
          </div>
      );
  }

  // 2. Startup Info Modal
  if (startupPhase === 'info') {
      return (
          <div className="flex flex-col items-center justify-center h-screen w-screen relative overflow-hidden font-sans fixed inset-0 z-[90]"
               style={{ backgroundColor: theme.bg, color: theme.text }}>
               
               {/* Background Ambience (consistent with MainMenu) */}
               <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-50">
                    <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[120px] rounded-full" />
                    <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full" />
               </div>

               <div className="z-10 max-w-md w-full mx-4 p-8 rounded-2xl shadow-2xl border animate-fade-in backdrop-blur-xl"
                    style={{ backgroundColor: theme.panel, borderColor: theme.border }}>
                    
                    <h2 className="text-xl font-bold mb-6 text-center text-blue-500 tracking-tight">
                        {t.startupTitle || "Development Notice"}
                    </h2>
                    
                    <div className="text-sm opacity-80 leading-relaxed whitespace-pre-line text-center mb-8">
                        {t.startupMessage}
                    </div>
                    
                    <button 
                        onClick={() => setStartupPhase('ready')}
                        className="w-full py-3 rounded-xl font-bold text-white shadow-lg hover:opacity-90 transition-all active:scale-[0.98]"
                        style={{ backgroundColor: theme.accent }}
                    >
                        {t.continue}
                    </button>
               </div>
          </div>
      );
  }

  // 3. Main Application Flow
  switch (currentScreen) {
    case 'start':
        return <MainMenu />;
    case 'projects':
        return <ProjectList />;
    case 'settings':
        return <SettingsMenu />;
    case 'editor':
        return <EditorUI />;
    default:
        return <MainMenu />;
  }
};

export default App;