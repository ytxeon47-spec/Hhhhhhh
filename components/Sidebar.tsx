import React, { useState, useRef } from 'react';
import { useStore } from '../store';
import { RIG_HIERARCHY, BoneDefinition, DEFAULT_TRANSFORM, THEME_COLORS, TRANSLATIONS, DEFAULT_MATERIAL } from '../constants';
import { ChevronRight, ChevronDown, Box, Layers, Sliders, Lightbulb, Video, Trash2, Zap, Sun, BoxSelect, Palette, Upload, X, Cloud, Image, Eye } from 'lucide-react';
import { HierarchyNode } from '../types';

const ImportedHierarchyItem: React.FC<{ 
    node: HierarchyNode;
    depth: number; 
}> = ({ node, depth }) => {
    const selectedObjectId = useStore(s => s.selectedObjectId);
    const selectObject = useStore(s => s.selectObject);
    
    const isSelected = selectedObjectId === node.id;
    const [expanded, setExpanded] = useState(true);
    const hasChildren = node.children && node.children.length > 0;

    return (
        <div>
            <div 
                className={`flex items-center py-1.5 px-2 cursor-pointer border-l-2 transition-all duration-150 my-0.5 rounded-r-md
                    ${isSelected 
                        ? 'border-blue-500 bg-blue-500/10 text-blue-400' 
                        : 'border-transparent text-gray-400 hover:bg-white/5 hover:text-gray-200'}`}
                style={{ paddingLeft: `${depth * 16 + 12}px` }}
                onClick={() => selectObject(node.id)}
            >
                <div 
                    onClick={(e) => { e.stopPropagation(); if (hasChildren) setExpanded(!expanded); }}
                    className={`mr-2 w-4 h-4 flex items-center justify-center ${hasChildren ? 'cursor-pointer hover:text-white' : 'opacity-20'}`}
                >
                    {hasChildren ? (expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />) : <div className="w-3" />}
                </div>
                {node.type === 'bone' ? <div className="w-2 h-2 rounded-full bg-gray-600 mr-2 border border-gray-400" /> : <Box size={12} className="mr-2 opacity-50" />}
                <span className="text-xs font-medium select-none tracking-wide truncate">{node.name.replace(/^.*_/, '')}</span>
            </div>
            {expanded && hasChildren && node.children && (
                <div>
                    {node.children.map(child => (
                        <ImportedHierarchyItem key={child.id} node={child} depth={depth + 1} />
                    ))}
                </div>
            )}
        </div>
    );
};

const HierarchyItem: React.FC<{ 
    def?: BoneDefinition; 
    name?: string;
    icon?: React.ReactNode;
    depth: number; 
    id?: string;
    isRoot?: boolean;
    importedRoot?: HierarchyNode[]; 
}> = ({ def, name, icon, depth, id, isRoot, importedRoot }) => {
    const selectedObjectId = useStore(s => s.selectedObjectId);
    const selectObject = useStore(s => s.selectObject);
    
    const itemId = id || def?.name || '';
    const itemName = name || def?.name || '';
    
    const isSelected = selectedObjectId === itemId;
    const [expanded, setExpanded] = useState(true);

    return (
        <div>
            <div 
                className={`flex items-center py-1.5 px-2 cursor-pointer border-l-2 transition-all duration-150 my-0.5 rounded-r-md
                    ${isSelected 
                        ? 'border-blue-500 bg-blue-500/10 text-blue-400' 
                        : 'border-transparent text-gray-400 hover:bg-white/5 hover:text-gray-200'}`}
                style={{ paddingLeft: `${depth * 16 + 12}px` }}
                onClick={() => selectObject(itemId)}
            >
                <div 
                    onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}
                    className="mr-2 w-4 h-4 flex items-center justify-center cursor-pointer hover:text-white"
                >
                    {(def?.children || importedRoot) ? (expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />) : <div className="w-3" />}
                </div>
                {icon || <Box size={14} className={`mr-2 ${isSelected ? 'opacity-100' : 'opacity-50'}`} />}
                <span className="text-xs font-medium select-none tracking-wide truncate">{itemName}</span>
            </div>
            
            {expanded && def && def.children && (
                <div>
                    {def.children.map(child => (
                        <HierarchyItem key={child.name} def={child} depth={depth + 1} />
                    ))}
                </div>
            )}
            
            {expanded && importedRoot && (
                <div>
                    {importedRoot.map(node => (
                        <ImportedHierarchyItem key={node.id} node={node} depth={depth + 1} />
                    ))}
                </div>
            )}
        </div>
    );
};

const PropertyInput: React.FC<{ label: string; value: number; onChange: (v: number) => void; theme: any }> = ({ label, value, onChange, theme }) => (
    <div className="flex items-center rounded-lg overflow-hidden border border-white/5 bg-black/20 focus-within:border-blue-500/50 focus-within:ring-1 focus-within:ring-blue-500/20 transition-all">
        <label className="w-6 text-[10px] font-bold text-center border-r border-white/5 h-full flex items-center justify-center cursor-ew-resize select-none text-gray-500">
            {label}
        </label>
        <input 
            type="number" 
            step="0.1"
            className="flex-1 bg-transparent px-2 py-1.5 text-xs outline-none w-0 text-white font-mono"
            value={isNaN(value) ? 0 : Number(value).toFixed(2)}
            onChange={(e) => onChange(parseFloat(e.target.value))}
        />
    </div>
);

const RangeInput: React.FC<{ label: string; value: number; min: number; max: number; onChange: (v: number) => void; theme: any }> = ({ label, value, min, max, onChange, theme }) => (
    <div className="mb-3">
         <div className="flex justify-between text-[10px] font-bold uppercase mb-1.5 text-gray-500">
             <span>{label}</span>
             <span className="text-blue-400 font-mono">{value?.toFixed(2) || '0.00'}</span>
         </div>
         <input 
            type="range"
            min={min}
            max={max}
            step="0.01"
            value={value || 0}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            className="w-full accent-blue-500 h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer"
         />
    </div>
);

const ColorInput: React.FC<{ label: string; value: string; onChange: (v: string) => void; theme: any }> = ({ label, value, onChange, theme }) => (
    <div className="flex items-center justify-between mb-3 bg-black/20 p-2 rounded-lg border border-white/5">
        <span className="text-[10px] font-bold uppercase text-gray-500">{label}</span>
        <div className="flex items-center">
            <div className="w-6 h-6 rounded-md border border-white/10 mr-2" style={{ backgroundColor: value }} />
            <input 
                type="color" 
                className="opacity-0 absolute w-8 h-6 cursor-pointer"
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />
            <span className="text-xs font-mono text-gray-400">{value}</span>
        </div>
    </div>
);

export const Sidebar: React.FC<{ isOpen?: boolean; onClose?: () => void }> = ({ isOpen, onClose }) => {
    const selectedObjectId = useStore(s => s.selectedObjectId);
    const animationData = useStore(s => s.animationData);
    const currentFrame = useStore(s => s.currentFrame);
    const updateObjectTransform = useStore(s => s.updateObjectTransform);
    const sceneObjects = useStore(s => s.sceneObjects);
    const updateObjectProperty = useStore(s => s.updateObjectProperty);
    const updateObjectMaterial = useStore(s => s.updateObjectMaterial);
    const removeSceneObject = useStore(s => s.removeSceneObject);
    const settings = useStore(s => s.settings);
    const metadata = useStore(s => s.metadata);
    const setActiveCamera = useStore(s => s.setActiveCamera);
    const activeCameraId = useStore(s => s.activeCameraId);

    const [activeTab, setActiveTab] = useState<'hierarchy' | 'properties' | 'material'>('hierarchy');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const theme = THEME_COLORS[settings.theme] || THEME_COLORS.dark;
    const t = TRANSLATIONS[settings.language] || TRANSLATIONS.en;
    const isMobile = settings.uiMode === 'mobile';

    const sceneObj = sceneObjects.find(o => o.id === selectedObjectId);
    let parentSceneObj = sceneObj;
    let selectedMeshName = '';
    
    if (!sceneObj && selectedObjectId && selectedObjectId.includes('_')) {
        const parts = selectedObjectId.split('_');
        const rootId = parts[0];
        selectedMeshName = parts.slice(1).join('_');
        parentSceneObj = sceneObjects.find(o => o.id === rootId);
    }
    
    const currentTrack = selectedObjectId ? animationData[selectedObjectId] : null;
    const currentTransform = currentTrack?.[currentFrame];
    
    let pos = DEFAULT_TRANSFORM.position;
    let rot = DEFAULT_TRANSFORM.rotation;
    let scl = DEFAULT_TRANSFORM.scale;
    
    if (currentTransform) {
        pos = currentTransform.position;
        rot = currentTransform.rotation;
        scl = currentTransform.scale;
    } else if (sceneObj) {
        pos = sceneObj.transform.position;
        rot = sceneObj.transform.rotation;
        scl = sceneObj.transform.scale;
    }

    const handleChange = (axis: 'x'|'y'|'z', type: 'position'|'rotation'|'scale', val: number) => {
        if (!selectedObjectId) return;
        const newTransform = {
            position: [...pos],
            rotation: [...rot],
            scale: [...scl]
        };
        const idx = axis === 'x' ? 0 : axis === 'y' ? 1 : 2;
        // @ts-ignore
        newTransform[type][idx] = val;
        updateObjectTransform(selectedObjectId, newTransform as any, true);
    };

    const handleTextureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0] && parentSceneObj && selectedMeshName) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                const base64 = ev.target?.result as string;
                updateObjectMaterial(parentSceneObj!.id, selectedMeshName, { texture: base64 });
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const removeTexture = () => {
        if (parentSceneObj && selectedMeshName) {
            updateObjectMaterial(parentSceneObj.id, selectedMeshName, { texture: undefined });
        }
    }

    let matData = DEFAULT_MATERIAL;
    if (parentSceneObj && selectedMeshName && parentSceneObj.materials) {
        matData = parentSceneObj.materials[selectedMeshName] || DEFAULT_MATERIAL;
    }

    const isMaterialAvailable = !!(parentSceneObj && selectedMeshName && parentSceneObj.type === 'model');
    
    const mobileStyles = isMobile ? {
        position: 'fixed' as const,
        top: 0,
        right: 0,
        bottom: 0,
        width: '320px',
        transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        zIndex: 50
    } : {};

    return (
        <div className={`flex flex-col h-full shadow-2xl z-20 border-l ${!isMobile ? 'w-80' : ''} backdrop-blur-xl bg-opacity-95`}
             style={{ backgroundColor: theme.panel, borderColor: theme.border, ...mobileStyles }}>
            
            {isMobile && (
                <div className="p-3 border-b flex justify-between items-center" style={{ borderColor: theme.border }}>
                    <span className="font-bold ml-2">Editor Panel</span>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10">
                        <X size={20} />
                    </button>
                </div>
            )}

            <div className="flex px-2 pt-2 gap-1 border-b pb-0" style={{ borderColor: theme.border }}>
                {[
                    { id: 'hierarchy', icon: Layers, label: t.outliner },
                    { id: 'properties', icon: Sliders, label: t.properties },
                    ...(isMaterialAvailable ? [{ id: 'material', icon: Palette, label: 'Mat' }] : [])
                ].map(tab => (
                    <button 
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-wider flex flex-col items-center justify-center transition-all rounded-t-lg mb-[-1px] border-t border-x
                        ${activeTab === tab.id 
                            ? 'text-blue-400 border-b-0 bg-opacity-100' 
                            : 'text-gray-500 border-transparent hover:text-gray-300 hover:bg-white/5'}`}
                        style={{ 
                            backgroundColor: activeTab === tab.id ? theme.panel : 'transparent',
                            borderColor: activeTab === tab.id ? theme.border : 'transparent'
                        }}
                    >
                        <tab.icon size={16} className="mb-1" />
                    </button>
                ))}
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar">
                {activeTab === 'hierarchy' && (
                    <div className="py-4">
                        {metadata.hasDefaultRig && (
                            <div className="mb-6 px-2">
                                <div className="px-2 py-1 text-[10px] font-bold uppercase text-blue-500 mb-2 tracking-widest">Character Rig</div>
                                <HierarchyItem def={RIG_HIERARCHY} depth={0} />
                            </div>
                        )}
                        
                        <div className="px-4 py-1 text-[10px] font-bold uppercase text-blue-500 mb-2 tracking-widest">Scene Objects</div>
                        {sceneObjects.length === 0 && !metadata.hasDefaultRig && (
                            <div className="px-4 py-8 text-xs text-gray-600 text-center italic border-2 border-dashed border-gray-800 rounded-xl mx-4">Empty Scene</div>
                        )}
                        <div className="px-2">
                            {sceneObjects.map(obj => {
                                let Icon = Box;
                                if (obj.type === 'light') Icon = obj.subtype === 'volumetric' ? Zap : (obj.subtype === 'directional' ? Sun : Lightbulb);
                                if (obj.type === 'camera') Icon = Video;
                                if (obj.type === 'model') Icon = BoxSelect;
                                if (obj.type === 'skybox') Icon = Cloud;
                                
                                return (
                                    <HierarchyItem 
                                        key={obj.id} 
                                        id={obj.id}
                                        name={obj.name} 
                                        icon={<Icon size={14} className="mr-2 opacity-70" />}
                                        depth={0} 
                                        importedRoot={obj.properties.hierarchy} 
                                    />
                                );
                            })}
                        </div>
                    </div>
                )}

                {activeTab === 'properties' && (
                    <div className="p-5">
                        {selectedObjectId ? (
                            <div className="space-y-6 animate-fade-in">
                                <div className="flex items-center justify-between pb-4 border-b border-white/5">
                                    <div className="flex items-center overflow-hidden">
                                        <div className="w-8 h-8 rounded bg-blue-500/10 flex items-center justify-center mr-3 text-blue-500">
                                            <Box size={16} />
                                        </div>
                                        <div>
                                            <div className="text-[10px] font-bold uppercase text-gray-500">Selected</div>
                                            <span className="font-bold text-sm truncate w-32 block text-white" title={selectedObjectId}>
                                                {sceneObj ? sceneObj.name : selectedObjectId.split('_').slice(1).join('_')}
                                            </span>
                                        </div>
                                    </div>
                                    {parentSceneObj && (
                                        <button 
                                            onClick={() => removeSceneObject(parentSceneObj!.id)}
                                            className="p-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all"
                                            title="Delete Object"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </div>

                                <div className="space-y-5">
                                    <div>
                                        <span className="text-[10px] font-bold uppercase mb-2 block text-gray-500">Position</span>
                                        <div className="grid grid-cols-3 gap-2">
                                            <PropertyInput label="X" value={pos[0]} onChange={(v) => handleChange('x', 'position', v)} theme={theme} />
                                            <PropertyInput label="Y" value={pos[1]} onChange={(v) => handleChange('y', 'position', v)} theme={theme} />
                                            <PropertyInput label="Z" value={pos[2]} onChange={(v) => handleChange('z', 'position', v)} theme={theme} />
                                        </div>
                                    </div>

                                    <div>
                                        <span className="text-[10px] font-bold uppercase mb-2 block text-gray-500">Rotation</span>
                                        <div className="grid grid-cols-3 gap-2">
                                            <PropertyInput label="X" value={rot[0]} onChange={(v) => handleChange('x', 'rotation', v)} theme={theme} />
                                            <PropertyInput label="Y" value={rot[1]} onChange={(v) => handleChange('y', 'rotation', v)} theme={theme} />
                                            <PropertyInput label="Z" value={rot[2]} onChange={(v) => handleChange('z', 'rotation', v)} theme={theme} />
                                        </div>
                                    </div>

                                    <div>
                                        <span className="text-[10px] font-bold uppercase mb-2 block text-gray-500">Scale</span>
                                        <div className="grid grid-cols-3 gap-2">
                                            <PropertyInput label="X" value={scl[0]} onChange={(v) => handleChange('x', 'scale', v)} theme={theme} />
                                            <PropertyInput label="Y" value={scl[1]} onChange={(v) => handleChange('y', 'scale', v)} theme={theme} />
                                            <PropertyInput label="Z" value={scl[2]} onChange={(v) => handleChange('z', 'scale', v)} theme={theme} />
                                        </div>
                                    </div>
                                </div>

                                {sceneObj && (
                                    <div className="pt-6 border-t border-white/5">
                                        <span className="text-[10px] font-bold uppercase mb-4 block text-blue-500 tracking-widest">Parameters</span>
                                        
                                        {sceneObj.type === 'light' && (
                                            <div className="space-y-3">
                                                <RangeInput 
                                                    label="Intensity" 
                                                    value={sceneObj.properties.intensity} min={0} max={20}
                                                    onChange={(v) => updateObjectProperty(sceneObj.id, 'intensity', v)} 
                                                    theme={theme}
                                                />
                                                {sceneObj.subtype !== 'directional' && (
                                                     <RangeInput 
                                                        label="Range" 
                                                        value={sceneObj.properties.range} min={0} max={50}
                                                        onChange={(v) => updateObjectProperty(sceneObj.id, 'range', v)} 
                                                        theme={theme}
                                                    />
                                                )}
                                                <ColorInput 
                                                    label="Color" 
                                                    value={sceneObj.properties.color} 
                                                    onChange={(v) => updateObjectProperty(sceneObj.id, 'color', v)} 
                                                    theme={theme}
                                                />
                                            </div>
                                        )}

                                        {sceneObj.type === 'camera' && (
                                            <div className="space-y-3">
                                                <button 
                                                    onClick={() => setActiveCamera(activeCameraId === sceneObj.id ? 'editor' : sceneObj.id)}
                                                    className={`w-full py-2 rounded-lg flex items-center justify-center font-bold text-xs uppercase transition-colors
                                                    ${activeCameraId === sceneObj.id ? 'bg-green-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
                                                >
                                                    <Eye size={14} className="mr-2" /> {activeCameraId === sceneObj.id ? 'Exit View' : 'Enter View'}
                                                </button>
                                                <RangeInput 
                                                    label="FOV" 
                                                    value={sceneObj.properties.fov} min={10} max={120}
                                                    onChange={(v) => updateObjectProperty(sceneObj.id, 'fov', v)} 
                                                    theme={theme}
                                                />
                                            </div>
                                        )}

                                        {sceneObj.type === 'skybox' && (
                                            <div className="space-y-3">
                                                <div>
                                                    <label className="text-[10px] font-bold uppercase text-gray-500 mb-2 block">Presets</label>
                                                    <div className="grid grid-cols-2 gap-2">
                                                        {['day', 'sunset', 'night'].map(p => (
                                                            <button
                                                                key={p}
                                                                onClick={() => {
                                                                    const presets: any = {
                                                                        day: { elevation: 0.5, azimuth: 0.25, exposure: 0.5 },
                                                                        sunset: { elevation: 0.05, azimuth: 0.25, exposure: 0.3 },
                                                                        night: { elevation: -0.1, azimuth: 0.25, exposure: 0.1 }
                                                                    };
                                                                    Object.keys(presets[p]).forEach(key => updateObjectProperty(sceneObj.id, key, presets[p][key]));
                                                                }}
                                                                className="py-2 text-xs rounded-lg border border-white/10 capitalize hover:bg-white/5 text-gray-400 transition-colors"
                                                            >
                                                                {p}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>

                                                <RangeInput 
                                                    label="Sun Elevation" 
                                                    value={sceneObj.properties.elevation} min={-0.2} max={1}
                                                    onChange={(v) => updateObjectProperty(sceneObj.id, 'elevation', v)} 
                                                    theme={theme}
                                                />
                                                <RangeInput 
                                                    label="Sun Azimuth" 
                                                    value={sceneObj.properties.azimuth} min={0} max={1}
                                                    onChange={(v) => updateObjectProperty(sceneObj.id, 'azimuth', v)} 
                                                    theme={theme}
                                                />
                                                <RangeInput 
                                                    label="Exposure" 
                                                    value={sceneObj.properties.exposure} min={0} max={2}
                                                    onChange={(v) => updateObjectProperty(sceneObj.id, 'exposure', v)} 
                                                    theme={theme}
                                                />
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-64 text-gray-600">
                                <Box size={48} className="mb-4 opacity-20" />
                                <span className="text-xs">No object selected</span>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'material' && (
                    <div className="p-5">
                        <div className="mb-6 pb-4 border-b border-white/5">
                            <h3 className="text-sm font-bold text-white mb-1">{selectedMeshName}</h3>
                            <div className="text-[10px] uppercase text-gray-500 font-bold">Material Settings</div>
                        </div>
                        
                        <div className="space-y-5">
                            <ColorInput 
                                label="Base Color" 
                                value={matData.color} 
                                onChange={(v) => updateObjectMaterial(parentSceneObj!.id, selectedMeshName, { color: v })}
                                theme={theme}
                            />
                            
                            <RangeInput 
                                label="Roughness" 
                                value={matData.roughness} 
                                min={0} max={1}
                                onChange={(v) => updateObjectMaterial(parentSceneObj!.id, selectedMeshName, { roughness: v })}
                                theme={theme}
                            />
                            
                            <RangeInput 
                                label="Metalness" 
                                value={matData.metalness} 
                                min={0} max={1}
                                onChange={(v) => updateObjectMaterial(parentSceneObj!.id, selectedMeshName, { metalness: v })}
                                theme={theme}
                            />
                            
                            <div className="pt-4 border-t border-white/5">
                                <div className="flex justify-between items-center mb-3">
                                    <div className="text-[10px] font-bold uppercase text-gray-500">{t.texture}</div>
                                    {matData.texture && (
                                        <button onClick={removeTexture} className="text-[10px] text-red-500 hover:text-red-400">Remove</button>
                                    )}
                                </div>
                                
                                {matData.texture ? (
                                    <div className="relative group rounded-lg overflow-hidden border border-white/10">
                                        <img src={matData.texture} alt="Texture" className="w-full h-32 object-cover" />
                                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <button 
                                                onClick={removeTexture}
                                                className="bg-red-600 p-2 rounded-full text-white hover:bg-red-500 transform hover:scale-110 transition-all"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="w-full py-8 border-2 border-dashed border-white/10 rounded-xl hover:bg-white/5 flex flex-col items-center justify-center transition-all group"
                                    >
                                        <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform text-blue-500">
                                            <Image size={20} />
                                        </div>
                                        <span className="text-xs text-gray-400 group-hover:text-white">Upload Texture</span>
                                    </button>
                                )}
                                <input 
                                    type="file" 
                                    ref={fileInputRef} 
                                    className="hidden" 
                                    accept="image/*"
                                    onChange={handleTextureUpload} 
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};