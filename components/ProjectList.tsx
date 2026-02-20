import React, { useState } from 'react';
import { useStore } from '../store';
import { ArrowLeft, Trash2, Copy, Edit2, FileBox, Search } from 'lucide-react';
import { ProjectMetadata } from '../types';
import { ConfirmDialog } from './ConfirmDialog';

export const ProjectList: React.FC = () => {
    const projectList = useStore(s => s.projectList);
    const setScreen = useStore(s => s.setScreen);
    const loadProject = useStore(s => s.loadProject);
    const deleteProject = useStore(s => s.deleteProject);
    const duplicateProject = useStore(s => s.duplicateProject);
    const renameProject = useStore(s => s.renameProject);

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [isRenameOpen, setIsRenameOpen] = useState(false);
    const [renameName, setRenameName] = useState('');

    const filtered = projectList.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const handleRename = () => {
        if (selectedId && renameName.trim()) {
            renameProject(selectedId, renameName);
            setIsRenameOpen(false);
        }
    };

    const handleDelete = () => {
        if (selectedId) {
            deleteProject(selectedId);
            setIsDeleteOpen(false);
            setSelectedId(null);
        }
    };

    return (
        <div className="flex flex-col h-full w-full bg-[#111] text-white p-8">
            <div className="max-w-5xl mx-auto w-full flex flex-col h-full">
                
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center">
                        <button onClick={() => setScreen('start')} className="mr-4 p-2 hover:bg-[#333] rounded-full transition-colors">
                            <ArrowLeft size={24} />
                        </button>
                        <h1 className="text-3xl font-bold">Projects</h1>
                    </div>
                    
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={18} />
                        <input 
                            type="text" 
                            placeholder="Search projects..." 
                            className="bg-[#222] border border-[#333] rounded-full pl-10 pr-4 py-2 text-sm focus:border-blue-500 outline-none w-64"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {/* List Container */}
                <div className="flex-1 bg-[#1a1a1a] border border-[#333] rounded-lg overflow-hidden flex flex-col">
                    <div className="flex items-center bg-[#252525] p-3 text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-[#333]">
                        <div className="w-12"></div>
                        <div className="flex-1">Name</div>
                        <div className="w-40">Modified</div>
                        <div className="w-40">Created</div>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto">
                        {filtered.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-gray-600">
                                <FileBox size={48} className="mb-4 opacity-50" />
                                <p>No projects found</p>
                            </div>
                        ) : (
                            filtered.map(project => (
                                <div 
                                    key={project.id}
                                    className={`flex items-center p-4 border-b border-[#333] cursor-pointer transition-colors ${selectedId === project.id ? 'bg-blue-900/20 border-l-4 border-l-blue-500' : 'hover:bg-[#222] border-l-4 border-l-transparent'}`}
                                    onClick={() => setSelectedId(project.id)}
                                    onDoubleClick={() => loadProject(project.id)}
                                >
                                    <div className="w-12 flex justify-center">
                                        <FileBox className={`${selectedId === project.id ? 'text-blue-400' : 'text-gray-500'}`} size={20} />
                                    </div>
                                    <div className="flex-1 font-medium text-gray-200">{project.name}</div>
                                    <div className="w-40 text-sm text-gray-500">{new Date(project.lastModified).toLocaleDateString()}</div>
                                    <div className="w-40 text-sm text-gray-500">{new Date(project.created).toLocaleDateString()}</div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Actions Footer */}
                <div className="h-20 flex items-center space-x-4 mt-4">
                     <button 
                        disabled={!selectedId}
                        onClick={() => selectedId && loadProject(selectedId)}
                        className="px-6 py-2 bg-blue-600 text-white rounded font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-500 transition-colors"
                    >
                        Open Project
                    </button>
                    <div className="h-8 w-px bg-[#333] mx-2"></div>
                    <button 
                        disabled={!selectedId}
                        onClick={() => {
                            const p = projectList.find(x => x.id === selectedId);
                            if(p) { setRenameName(p.name); setIsRenameOpen(true); }
                        }}
                        className="px-4 py-2 bg-[#2a2a2a] hover:bg-[#333] text-gray-300 rounded flex items-center disabled:opacity-50"
                    >
                        <Edit2 size={16} className="mr-2" /> Rename
                    </button>
                    <button 
                        disabled={!selectedId}
                        onClick={() => selectedId && duplicateProject(selectedId)}
                        className="px-4 py-2 bg-[#2a2a2a] hover:bg-[#333] text-gray-300 rounded flex items-center disabled:opacity-50"
                    >
                        <Copy size={16} className="mr-2" /> Duplicate
                    </button>
                    <button 
                        disabled={!selectedId}
                        onClick={() => setIsDeleteOpen(true)}
                        className="px-4 py-2 bg-[#2a2a2a] hover:bg-red-900/50 text-red-400 rounded flex items-center disabled:opacity-50 ml-auto"
                    >
                        <Trash2 size={16} className="mr-2" /> Delete
                    </button>
                </div>
            </div>

            <ConfirmDialog 
                isOpen={isDeleteOpen}
                title="Delete Project?"
                message="This action cannot be undone."
                onConfirm={handleDelete}
                onCancel={() => setIsDeleteOpen(false)}
            />

            {/* Simple Rename Modal */}
            {isRenameOpen && (
                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
                    <div className="bg-[#2a2a2a] border border-[#444] rounded-lg p-6 w-96">
                        <h2 className="text-xl font-bold mb-4">Rename Project</h2>
                        <input 
                            autoFocus
                            className="w-full bg-[#111] border border-[#444] rounded px-3 py-2 text-white mb-6 outline-none focus:border-blue-500"
                            value={renameName}
                            onChange={(e) => setRenameName(e.target.value)}
                        />
                        <div className="flex justify-end space-x-2">
                             <button onClick={() => setIsRenameOpen(false)} className="px-4 py-2 text-gray-400 hover:text-white">Cancel</button>
                             <button onClick={handleRename} className="px-4 py-2 bg-blue-600 rounded text-white hover:bg-blue-500">Rename</button>
                        </div>
                    </div>
                 </div>
            )}
        </div>
    );
};