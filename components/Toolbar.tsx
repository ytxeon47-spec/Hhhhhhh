import React from 'react';
import { useStore } from '../store';
import { Move, RefreshCw, Maximize2, MousePointer2 } from 'lucide-react';
import { EditorMode } from '../types';
import { THEME_COLORS } from '../constants';

const ToolBtn: React.FC<{ mode: EditorMode; icon: React.ReactNode; current: EditorMode; setMode: (m: EditorMode) => void; label: string; theme: any }> = ({ mode, icon, current, setMode, label, theme }) => (
    <button 
        onClick={() => setMode(mode)}
        className={`group relative p-2.5 rounded-xl mb-3 transition-all duration-200 
        ${current === mode ? 'shadow-lg scale-105' : 'hover:scale-105'}`}
        style={{ 
            backgroundColor: current === mode ? theme.accent : 'transparent',
            color: current === mode ? '#fff' : theme.textMuted,
        }}
    >
        {icon}
        {/* Tooltip */}
        <div className="absolute left-full top-1/2 -translate-y-1/2 ml-4 px-2 py-1 bg-black text-[10px] font-bold text-white rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity">
            {label}
        </div>
    </button>
);

export const Toolbar: React.FC = () => {
    const editorMode = useStore(s => s.editorMode);
    const setEditorMode = useStore(s => s.setEditorMode);
    const settings = useStore(s => s.settings);
    const theme = settings?.theme ? (THEME_COLORS[settings.theme] || THEME_COLORS.dark) : THEME_COLORS.dark;

    return (
        <div className="w-14 border-r flex flex-col items-center py-6 z-20 shadow-xl transition-colors"
             style={{ backgroundColor: theme.panel, borderColor: theme.border }}>
            <ToolBtn mode="select" icon={<MousePointer2 size={18} />} current={editorMode} setMode={setEditorMode} label="Select" theme={theme} />
            <div className="w-6 h-px mb-3 opacity-20" style={{ backgroundColor: theme.border }}></div>
            <ToolBtn mode="translate" icon={<Move size={18} />} current={editorMode} setMode={setEditorMode} label="Move" theme={theme} />
            <ToolBtn mode="rotate" icon={<RefreshCw size={18} />} current={editorMode} setMode={setEditorMode} label="Rotate" theme={theme} />
            <ToolBtn mode="scale" icon={<Maximize2 size={18} />} current={editorMode} setMode={setEditorMode} label="Scale" theme={theme} />
        </div>
    );
};