import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { useStore } from '../store';
import { THEME_COLORS } from '../constants';

interface ConfirmDialogProps {
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
    onAlt?: () => void; 
    altText?: string;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({ 
    isOpen, title, message, onConfirm, onCancel, onAlt, altText 
}) => {
    const settings = useStore(s => s.settings);
    const theme = THEME_COLORS[settings.theme] || THEME_COLORS.dark;

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 animate-fade-in backdrop-blur-sm">
            <div className="border rounded-xl shadow-2xl p-6 w-96 transform transition-all scale-100"
                 style={{ backgroundColor: theme.panel, borderColor: theme.border }}>
                <div className="flex items-center mb-4 text-amber-500">
                    <AlertTriangle size={24} className="mr-3" />
                    <h2 className="text-xl font-bold" style={{ color: theme.text }}>{title}</h2>
                </div>
                
                <p className="mb-8 opacity-80" style={{ color: theme.text }}>{message}</p>
                
                <div className="flex justify-end space-x-3">
                    {onAlt && (
                        <button 
                            onClick={onAlt}
                            className="px-4 py-2 rounded transition-colors opacity-70 hover:opacity-100 hover:bg-gray-500/10"
                            style={{ color: theme.text }}
                        >
                            {altText || 'Discard'}
                        </button>
                    )}
                     <button 
                        onClick={onCancel}
                        className="px-4 py-2 rounded border border-transparent transition-colors opacity-70 hover:opacity-100 hover:bg-gray-500/10"
                        style={{ color: theme.text }}
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={onConfirm}
                        className="px-4 py-2 text-white rounded font-medium shadow-lg transition-colors hover:opacity-90"
                        style={{ backgroundColor: theme.accent }}
                    >
                        Confirm
                    </button>
                </div>
            </div>
        </div>
    );
};