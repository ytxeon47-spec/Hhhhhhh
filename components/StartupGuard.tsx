import React from 'react';

interface Props {
  children?: React.ReactNode;
}

interface State {
  hasError: boolean;
}

export class StartupGuard extends React.Component<Props, State> {
  declare props: Props;
  state: State = { hasError: false };

  static getDerivedStateFromError(error: any) {
    return { hasError: true };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("FrameForge Engine Critical Error:", error, errorInfo);
    
    // Auto-retry logic with safety checks for storage access
    try {
        const hasRetried = window.sessionStorage?.getItem('frameforge_startup_retry');
        
        if (!hasRetried) {
            console.warn("Attempting automatic engine re-initialization...");
            try {
                window.sessionStorage?.setItem('frameforge_startup_retry', 'true');
            } catch(e) {}
            
            // Attempt to fix potential bad state causing the crash
            try {
                // We don't clear projects (data loss), but we clear settings which might be corrupt
                window.localStorage?.removeItem('prismalite_settings'); 
            } catch(e) {}
            
            // Force reload
            window.location.reload();
        }
    } catch (e) {
        console.error("Startup recovery failed:", e);
    }
  }

  render() {
    if (this.state.hasError) {
      // Fallback UI if auto-retry failed.
      // Uses inline styles to ensure visibility even if CSS/Tailwind fails to load.
      return (
        <div style={{ backgroundColor: '#050505', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', width: '100vw' }} className="flex flex-col items-center justify-center h-screen w-screen bg-[#050505] text-white p-8 font-sans">
             <div style={{ borderColor: 'rgba(127,29,29,0.5)', backgroundColor: 'rgba(127,29,29,0.1)' }} className="max-w-md text-center border border-red-900/50 bg-red-900/10 p-8 rounded-2xl">
                 <h1 style={{ color: '#ef4444' }} className="text-xl font-black mb-4 text-red-500 uppercase tracking-widest">Initialization Failed</h1>
                 <p className="opacity-60 mb-8 text-sm leading-relaxed text-white">
                     The graphics engine could not start correctly. This may be due to a hardware compatibility issue or a temporary glitch.
                 </p>
                 <button 
                    onClick={() => { 
                        try { window.sessionStorage?.removeItem('frameforge_startup_retry'); } catch(e){}
                        window.location.reload(); 
                    }} 
                    style={{ backgroundColor: '#dc2626', color: 'white' }}
                    className="px-8 py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-red-900/20"
                 >
                     Force Restart
                 </button>
             </div>
        </div>
      );
    }

    return this.props.children;
  }
}