import React, { useState } from 'react';
import { useStore } from '../store';
import { ArrowLeft, RefreshCcw, Info, X, Smartphone, Monitor, Zap } from 'lucide-react';
import { THEME_COLORS, TRANSLATIONS } from '../constants';
import { Language, Theme, PerformanceMode } from '../types';

export const SettingsMenu: React.FC = () => {
    const settings = useStore(s => s.settings);
    const updateSettings = useStore(s => s.updateSettings);
    const setScreen = useStore(s => s.setScreen);
    const [showAbout, setShowAbout] = useState(false);

    const theme = THEME_COLORS[settings.theme] || THEME_COLORS.dark;
    const t = TRANSLATIONS[settings.language] || TRANSLATIONS.en;

    const handleChange = (key: keyof typeof settings, value: any) => {
        updateSettings({ [key]: value });
    };

    return (
        <div className="flex flex-col h-full w-full p-8 font-sans overflow-y-auto" style={{ backgroundColor: theme.bg, color: theme.text }}>
            <div className="max-w-3xl mx-auto w-full animate-fade-in">
                <div className="flex items-center mb-8">
                    <button 
                        onClick={() => setScreen('start')} 
                        className="mr-4 p-3 rounded-full transition-colors bg-white/5 hover:bg-white/10"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="text-4xl font-black tracking-tight">{t.settings}</h1>
                </div>

                <div className="rounded-2xl p-8 space-y-10 shadow-2xl border backdrop-blur-sm" style={{ backgroundColor: theme.panel, borderColor: theme.border }}>
                    
                    {/* General Section */}
                    <div>
                        <h2 className="text-xs font-bold uppercase tracking-widest mb-6 pb-2 border-b border-white/5 text-blue-500">General</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <label className="block text-sm font-medium mb-3 opacity-70">{t.language}</label>
                                <div className="relative">
                                    <select 
                                        value={settings.language}
                                        onChange={(e) => handleChange('language', e.target.value as Language)}
                                        className="w-full appearance-none border rounded-xl px-4 py-3 outline-none focus:border-blue-500 bg-black/20"
                                        style={{ borderColor: theme.border, color: theme.text }}
                                    >
                                        <option value="en">English</option>
                                        <option value="ru">Русский</option>
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">▼</div>
                                </div>
                            </div>
                             <div>
                                <label className="block text-sm font-medium mb-3 opacity-70">{t.uiScale}</label>
                                <input 
                                    type="range" min="0.8" max="1.5" step="0.1"
                                    value={settings.uiScale}
                                    onChange={(e) => handleChange('uiScale', parseFloat(e.target.value))}
                                    className="w-full accent-blue-500 h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer"
                                />
                                <div className="text-right text-xs opacity-50 mt-1 font-mono">{settings.uiScale}x</div>
                            </div>
                        </div>
                    </div>

                    {/* Interface Section */}
                    <div>
                         <h2 className="text-xs font-bold uppercase tracking-widest mb-6 pb-2 border-b border-white/5 text-blue-500">Interface</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                             <div>
                                <label className="block text-sm font-medium mb-3 opacity-70">{t.theme}</label>
                                <div className="flex space-x-4">
                                    <label className={`flex-1 flex items-center justify-center space-x-2 cursor-pointer p-3 rounded-xl border transition-all ${settings.theme === 'dark' ? 'bg-blue-600/20 border-blue-500 text-blue-400' : 'border-white/10 hover:bg-white/5'}`}>
                                        <input 
                                            type="radio" 
                                            checked={settings.theme === 'dark'} 
                                            onChange={() => handleChange('theme', 'dark')}
                                            className="hidden"
                                        />
                                        <span>Dark</span>
                                    </label>
                                     <label className={`flex-1 flex items-center justify-center space-x-2 cursor-pointer p-3 rounded-xl border transition-all ${settings.theme === 'light' ? 'bg-blue-600/20 border-blue-500 text-blue-400' : 'border-white/10 hover:bg-white/5'}`}>
                                        <input 
                                            type="radio" 
                                            checked={settings.theme === 'light'} 
                                            onChange={() => handleChange('theme', 'light')}
                                            className="hidden"
                                        />
                                        <span>Light</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Performance Section */}
                    <div>
                         <h2 className="text-xs font-bold uppercase tracking-widest mb-6 pb-2 border-b border-white/5 text-blue-500">{t.performance}</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="col-span-2">
                                <label className="flex items-center justify-between p-4 rounded-xl border border-white/10 hover:bg-white/5 cursor-pointer transition-colors">
                                    <div>
                                        <div className="font-bold text-white mb-1">Optimize for Mobile / Low-End</div>
                                        <div className="text-xs opacity-50">Disables shadows, anti-aliasing, and skybox effects to save battery.</div>
                                    </div>
                                    <div className="relative inline-block w-12 align-middle select-none transition duration-200 ease-in ml-4">
                                        <input 
                                            type="checkbox" 
                                            checked={settings.performanceMode === 'low'}
                                            onChange={(e) => handleChange('performanceMode', e.target.checked ? 'low' : 'high')}
                                            className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer"
                                            style={{ right: settings.performanceMode === 'low' ? '0' : '50%', borderColor: settings.performanceMode === 'low' ? '#3b82f6' : '#ccc' }}
                                        />
                                        <label className={`toggle-label block overflow-hidden h-6 rounded-full cursor-pointer ${settings.performanceMode === 'low' ? 'bg-blue-500' : 'bg-gray-700'}`}></label>
                                    </div>
                                </label>
                            </div>
                        
                            <div>
                                <label className="block text-sm font-medium mb-3 opacity-70">{t.autosave} (sec)</label>
                                <input 
                                    type="number" 
                                    value={settings.autosaveInterval}
                                    onChange={(e) => handleChange('autosaveInterval', parseInt(e.target.value))}
                                    className="w-full border rounded-xl px-4 py-3 outline-none focus:border-blue-500 bg-black/20"
                                    style={{ borderColor: theme.border, color: theme.text }}
                                />
                            </div>
                        </div>
                    </div>

                </div>

                <div className="mt-8 flex justify-between">
                     <button 
                        onClick={() => setShowAbout(true)}
                        className="flex items-center hover:opacity-80 transition-colors opacity-60 hover:text-white"
                     >
                        <Info size={16} className="mr-2" /> {t.about}
                     </button>

                     <button 
                        onClick={() => updateSettings({ autosaveInterval: 60, cameraSensitivity: 1, uiScale: 1, performanceMode: 'high' })}
                        className="flex items-center hover:opacity-80 transition-colors opacity-60 hover:text-white"
                     >
                        <RefreshCcw size={16} className="mr-2" /> {t.reset}
                     </button>
                </div>
            </div>

            {/* About Modal */}
            {showAbout && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in">
                    <div className="relative rounded-2xl p-8 max-w-sm w-full shadow-2xl border border-white/10" style={{ backgroundColor: theme.panel, color: theme.text }}>
                        <button 
                            onClick={() => setShowAbout(false)}
                            className="absolute top-4 right-4 opacity-50 hover:opacity-100 p-2"
                        >
                            <X size={20} />
                        </button>
                        <h2 className="text-3xl font-black mb-2 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">FrameForge</h2>
                        <div className="text-sm font-mono opacity-50 mb-8">v3.1 Beta</div>
                        
                        <div className="mb-6 p-6 rounded-xl bg-white/5 border border-white/5">
                            <p className="text-lg font-bold mb-2 text-center text-white">{t.creditsTitle}</p>
                            <p className="text-xs text-center opacity-60 leading-relaxed">{t.creditsDesc}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};