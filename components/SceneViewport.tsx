import React, { Suspense, useEffect, useState, useRef, useCallback } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, TransformControls, PerspectiveCamera, Sky, Environment } from '@react-three/drei';
import { Rig } from './Rig';
import { useStore } from '../store';
import { SceneObject, Transform, SceneObjectType, HierarchyNode } from '../types';
import * as THREE from 'three';
import { Plus, Video, Lightbulb, Zap, Sun, Upload, Box, Cloud, AlertTriangle } from 'lucide-react';
import { DEFAULT_TRANSFORM, TRANSLATIONS } from '../constants';
// @ts-ignore
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
// @ts-ignore
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
// @ts-ignore
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
// @ts-ignore
import { STLLoader } from 'three/addons/loaders/STLLoader.js';

import { ImportedObject } from './ImportedObject';
import { RenderOrchestrator } from './RenderOrchestrator';

// --- Helpers ---
const interpolate = (track: Record<number, Transform>, frame: number): Transform => {
  const frames = Object.keys(track).map(Number).sort((a, b) => a - b);
  if (frames.length === 0) return DEFAULT_TRANSFORM;
  if (track[frame]) return track[frame];
  if (frame < frames[0]) return track[frames[0]];
  if (frame > frames[frames.length - 1]) return track[frames[frames.length - 1]];
  
  let prevFrame = frames[0];
  let nextFrame = frames[frames.length - 1];
  
  for (let i = 0; i < frames.length; i++) {
    if (frames[i] < frame) prevFrame = frames[i];
    if (frames[i] > frame) {
      nextFrame = frames[i];
      break;
    }
  }
  const progress = (frame - prevFrame) / (nextFrame - prevFrame);
  const prev = track[prevFrame];
  const next = track[nextFrame];
  const pos = new THREE.Vector3(...prev.position).lerp(new THREE.Vector3(...next.position), progress);
  const scale = new THREE.Vector3(...prev.scale).lerp(new THREE.Vector3(...next.scale), progress);
  const qPrev = new THREE.Quaternion().setFromEuler(new THREE.Euler(...prev.rotation));
  const qNext = new THREE.Quaternion().setFromEuler(new THREE.Euler(...next.rotation));
  qPrev.slerp(qNext, progress);
  const rot = new THREE.Euler().setFromQuaternion(qPrev);
  return { position: [pos.x, pos.y, pos.z], rotation: [rot.x, rot.y, rot.z], scale: [scale.x, scale.y, scale.z] };
};

// --- Scene Object Wrappers ---

const DynamicLight: React.FC<{ obj: SceneObject; isSelected: boolean; onSelect: (id: string) => void }> = ({ obj, isSelected, onSelect }) => {
    const groupRef = useRef<THREE.Group>(null);
    const animationData = useStore(s => s.animationData);
    const currentFrame = useStore(s => s.currentFrame);
    const settings = useStore(s => s.settings);
    const isRendering = useStore(s => s.renderState.isRendering);
    
    // Performance: Shadows disabled in low mode
    const castShadow = settings.performanceMode !== 'low';

    useFrame(() => {
        if (!groupRef.current) return;
        const track = animationData[obj.id];
        let transform = obj.transform;
        if (track && Object.keys(track).length > 0) {
            transform = interpolate(track, currentFrame);
        }
        groupRef.current.position.set(...transform.position);
        groupRef.current.rotation.set(...transform.rotation);
    });

    return (
        <group ref={groupRef} name={obj.id} onClick={(e) => { e.stopPropagation(); onSelect(obj.id); }}>
            {obj.subtype === 'point' && (
                <pointLight 
                    intensity={obj.properties.intensity} 
                    distance={obj.properties.range} 
                    color={obj.properties.color} 
                    castShadow={castShadow}
                    shadow-bias={-0.001}
                />
            )}
            {obj.subtype === 'directional' && (
                <directionalLight 
                    intensity={obj.properties.intensity} 
                    color={obj.properties.color} 
                    castShadow={castShadow}
                    shadow-bias={-0.001}
                />
            )}
            {obj.subtype === 'volumetric' && (
                 <spotLight
                    intensity={obj.properties.intensity} 
                    color={obj.properties.color}
                    angle={0.5}
                    penumbra={0.5}
                    castShadow={castShadow}
                    shadow-bias={-0.001}
                 />
            )}

            {/* Visual Helper - Hide during render */}
            {!isRendering && (
                <mesh>
                    <sphereGeometry args={[0.2, 8, 8]} />
                    <meshBasicMaterial color={isSelected ? "#ff9900" : "yellow"} wireframe />
                </mesh>
            )}
            
            {/* Fake Volumetric Cone - Only in High/Balanced mode */}
            {obj.subtype === 'volumetric' && settings.performanceMode !== 'low' && (
                <mesh position={[0, -2, 0]} rotation={[0,0,0]}>
                    <coneGeometry args={[1, 4, 32]} />
                    <meshBasicMaterial color={obj.properties.color} transparent opacity={0.1} depthWrite={false} side={THREE.DoubleSide} />
                </mesh>
            )}
        </group>
    );
};

const DynamicCamera: React.FC<{ obj: SceneObject; isSelected: boolean; onSelect: (id: string) => void }> = ({ obj, isSelected, onSelect }) => {
    const groupRef = useRef<THREE.Group>(null);
    const animationData = useStore(s => s.animationData);
    const currentFrame = useStore(s => s.currentFrame);
    const activeCameraId = useStore(s => s.activeCameraId);
    const isRendering = useStore(s => s.renderState.isRendering);
    
    useFrame(() => {
        if (!groupRef.current) return;
        const track = animationData[obj.id];
        let transform = obj.transform;
        if (track && Object.keys(track).length > 0) {
            transform = interpolate(track, currentFrame);
        }
        groupRef.current.position.set(...transform.position);
        groupRef.current.rotation.set(...transform.rotation);
        
        groupRef.current.scale.set(...transform.scale);
    });

    return (
        <group ref={groupRef} name={obj.id} onClick={(e) => { e.stopPropagation(); onSelect(obj.id); }}>
            {/* The actual Camera component if active */}
            {activeCameraId === obj.id && (
                <PerspectiveCamera makeDefault fov={obj.properties.fov} />
            )}
            
            {/* Visual Representation - Hide during render */}
            {!isRendering && (
                <>
                    <mesh rotation={[0, Math.PI, 0]}>
                        <coneGeometry args={[0.3, 0.5, 4]} />
                        <meshStandardMaterial color={isSelected ? "#ff9900" : "#555"} />
                    </mesh>
                    <group rotation={[0, Math.PI, 0]}>
                        <lineSegments>
                             <edgesGeometry args={[new THREE.ConeGeometry(0.3, 0.5, 4)]} />
                             <lineBasicMaterial color={isSelected ? "#fff" : "#888"} />
                        </lineSegments>
                    </group>
                </>
            )}
        </group>
    );
};

const DynamicSkybox: React.FC<{ obj: SceneObject }> = ({ obj }) => {
    const settings = useStore(s => s.settings);
    // In fallback/safe mode, performanceMode might be forced to low
    if (settings.performanceMode === 'low') return null;

    const sunPosition = new THREE.Vector3();
    const phi = THREE.MathUtils.degToRad(90 - (obj.properties.elevation * 180 - 90)); 
    const theta = THREE.MathUtils.degToRad(obj.properties.azimuth * 360);
    sunPosition.setFromSphericalCoords(1, phi, theta);

    return (
        <>
            <Sky 
                distance={450000} 
                sunPosition={sunPosition} 
                inclination={0} 
                azimuth={0.25} 
                turbidity={obj.properties.turbidity || 10}
                rayleigh={obj.properties.rayleigh || 3}
            />
            <ambientLight intensity={obj.properties.exposure * 0.5 + 0.2} />
        </>
    );
};

const GizmoManager = () => {
    const { scene } = useThree();
    const selectedObjectId = useStore(s => s.selectedObjectId);
    const editorMode = useStore(s => s.editorMode);
    const updateObjectTransform = useStore(s => s.updateObjectTransform);
    const isRendering = useStore(s => s.renderState.isRendering);
    const [targetObj, setTargetObj] = useState<THREE.Object3D | null>(null);

    useEffect(() => {
        if (!selectedObjectId || isRendering) {
            setTargetObj(null);
            return;
        }
        const t = setTimeout(() => {
            const found = scene.getObjectByName(selectedObjectId);
            setTargetObj(found || null);
        }, 10);
        return () => clearTimeout(t);
    }, [selectedObjectId, scene, isRendering]);
    
    return (
        <>
            {targetObj && selectedObjectId && !isRendering && (
                <TransformControls 
                    object={targetObj} 
                    mode={editorMode}
                    size={0.8}
                    onChange={() => {
                       if (targetObj) {
                           updateObjectTransform(selectedObjectId, {
                               position: targetObj.position.toArray() as [number, number, number],
                               rotation: [targetObj.rotation.x, targetObj.rotation.y, targetObj.rotation.z],
                               scale: targetObj.scale.toArray() as [number, number, number]
                           }, true);
                       }
                    }}
                />
            )}
        </>
    );
}

const SceneContent = () => {
    const sceneObjects = useStore(s => s.sceneObjects);
    const selectedObjectId = useStore(s => s.selectedObjectId);
    const selectObject = useStore(s => s.selectObject);
    const metadata = useStore(s => s.metadata);
    const isRendering = useStore(s => s.renderState.isRendering);

    const hasSkybox = sceneObjects.some(o => o.type === 'skybox');

    return (
        <>
            <RenderOrchestrator />

            {!hasSkybox && <color attach="background" args={['#050505']} />}
            
            {/* STRONG BASE LIGHTING: Ensures visibility even without manual lights */}
            <ambientLight intensity={1.5} color="#ffffff" />
            <hemisphereLight intensity={1.0} groundColor="#444444" color="#ffffff" />

            {!isRendering && <gridHelper args={[20, 20, 0x444444, 0x222222]} />}
            
            {/* Legacy Rig handled separately inside component */}
            {metadata.hasDefaultRig && <Rig />}
            
            {sceneObjects.map(obj => {
                if (obj.type === 'light') return <DynamicLight key={obj.id} obj={obj} isSelected={selectedObjectId === obj.id} onSelect={selectObject} />;
                if (obj.type === 'camera') return <DynamicCamera key={obj.id} obj={obj} isSelected={selectedObjectId === obj.id} onSelect={selectObject} />;
                if (obj.type === 'model') return <ImportedObject key={obj.id} obj={obj} isSelected={selectedObjectId === obj.id || (selectedObjectId?.startsWith(obj.id) ?? false)} onSelect={selectObject} />;
                if (obj.type === 'skybox') return <DynamicSkybox key={obj.id} obj={obj} />;
                return null;
            })}
            
            <GizmoManager />
        </>
    )
}

// --- Renderer Fallback System ---

interface RendererGuardProps {
    children: React.ReactNode;
    onContextLost: () => void;
}

class RendererGuard extends React.Component<RendererGuardProps, { hasError: boolean }> {
  declare props: RendererGuardProps;
  state = { hasError: false };

  static getDerivedStateFromError() { return { hasError: true }; }
  
  componentDidCatch(error: any) {
    console.error("Renderer Error:", error);
    this.props.onContextLost();
  }
  
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

const RobustCanvas: React.FC<{ 
    children: React.ReactNode, 
    isLowPerformance: boolean,
    cameraProps: any 
}> = ({ children, isLowPerformance, cameraProps }) => {
    const [renderKey, setRenderKey] = useState(0);
    const [safeMode, setSafeMode] = useState(false);
    
    const handleContextLost = useCallback(() => {
        console.warn("WebGL Context Lost or Render Error. Attempting recovery...");
        if (!safeMode) {
            console.log("Switching to Safe Mode (Low Performance) renderer.");
            setSafeMode(true);
        }
        setTimeout(() => setRenderKey(k => k + 1), 100);
    }, [safeMode]);

    const handleCreated = (state: any) => {
        const gl = state.gl;
        gl.domElement.addEventListener('webglcontextlost', (event: Event) => {
            event.preventDefault();
            handleContextLost();
        }, false);
        
        gl.domElement.addEventListener('webglcontextrestored', () => {
            console.log("WebGL Context Restored");
            setRenderKey(k => k + 1);
        }, false);
    };

    const finalLowPerf = isLowPerformance || safeMode;

    return (
        <div className="w-full h-full relative bg-[#050505]">
            {safeMode && (
                <div className="absolute top-2 left-2 z-50 px-2 py-1 bg-yellow-900/20 border border-yellow-700/50 rounded text-[10px] text-yellow-500 flex items-center pointer-events-none">
                    <AlertTriangle size={10} className="mr-1" /> Safe Mode
                </div>
            )}
            
            <RendererGuard onContextLost={handleContextLost} key={renderKey}>
                <Canvas
                    key={renderKey}
                    shadows={!finalLowPerf}
                    dpr={finalLowPerf ? 1 : [1, 2]}
                    camera={cameraProps}
                    gl={{ 
                        antialias: !finalLowPerf, 
                        preserveDrawingBuffer: true,
                        powerPreference: finalLowPerf ? 'low-power' : 'high-performance',
                        failIfMajorPerformanceCaveat: false
                    }}
                    onCreated={handleCreated}
                    onPointerMissed={() => {}} 
                >
                    {children}
                </Canvas>
            </RendererGuard>
        </div>
    );
};

export const SceneViewport: React.FC = () => {
  const addSceneObject = useStore(s => s.addSceneObject);
  const importSceneObject = useStore(s => s.importSceneObject);
  const settings = useStore(s => s.settings);
  const activeCameraId = useStore(s => s.activeCameraId);
  const setActiveCamera = useStore(s => s.setActiveCamera);
  const t = settings?.language ? (TRANSLATIONS[settings.language] || TRANSLATIONS.en) : TRANSLATIONS.en;

  const [showAddMenu, setShowAddMenu] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper function to extract hierarchy from a Three.js object
  const extractHierarchy = (root: THREE.Object3D, rootId: string): HierarchyNode[] => {
      const nodes: HierarchyNode[] = [];
      if (!root || !root.children) return nodes;
      
      root.children.forEach(child => {
          // Robust detection for anything transformable
          if (child.name || child.type === 'Bone' || child.type === 'Mesh' || child.type === 'SkinnedMesh' || child.type === 'Group') {
              if(!child.name) child.name = `${child.type}_${child.uuid.slice(0,4)}`;
              
              const fullId = `${rootId}_${child.name}`;
              const node: HierarchyNode = {
                  id: fullId,
                  name: child.name,
                  type: child.type === 'Bone' ? 'bone' : 'mesh',
                  children: extractHierarchy(child, rootId)
              };
              nodes.push(node);
          }
      });
      return nodes;
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (file.size > 150 * 1024 * 1024) {
          alert("File size exceeds 150MB limit.");
          return;
      }

      const reader = new FileReader();
      const lower = file.name.toLowerCase();
      const isGLB = lower.endsWith('.glb') || lower.endsWith('.gltf');
      const isOBJ = lower.endsWith('.obj');
      const isFBX = lower.endsWith('.fbx');
      const isSTL = lower.endsWith('.stl');

      if (!isGLB && !isOBJ && !isFBX && !isSTL) {
          alert("Unsupported file type. Please use GLB, OBJ, FBX, or STL.");
          return;
      }

      reader.onload = (event) => {
          const result = event.target?.result;
          const objectId = crypto.randomUUID();
          
          if (isOBJ && typeof result === 'string') {
               const newObj: SceneObject = {
                  id: objectId,
                  name: file.name,
                  type: 'model',
                  subtype: 'obj',
                  transform: { ...DEFAULT_TRANSFORM, position: [0, 0, 0] },
                  properties: { modelData: result, hierarchy: [] }
              };
              importSceneObject(newObj);
          } else if (result instanceof ArrayBuffer) {
              const buffer = result;
              if (isGLB) {
                  const loader = new GLTFLoader();
                  loader.parse(buffer, '', (gltf: any) => {
                      const hierarchy = extractHierarchy(gltf.scene, objectId);
                      const newObj: SceneObject = {
                          id: objectId,
                          name: file.name,
                          type: 'model',
                          subtype: 'glb',
                          transform: { ...DEFAULT_TRANSFORM, position: [0, 0, 0] },
                          properties: { modelData: buffer, hierarchy: hierarchy }
                      };
                      importSceneObject(newObj);
                  }, (err: any) => console.error("GLTF Parse Error", err));
              } else if (isFBX) {
                  const loader = new FBXLoader();
                  try {
                      const group = loader.parse(buffer, '');
                      const hierarchy = extractHierarchy(group, objectId);
                      const newObj: SceneObject = {
                          id: objectId,
                          name: file.name,
                          type: 'model',
                          subtype: 'fbx',
                          transform: { ...DEFAULT_TRANSFORM, position: [0, 0, 0] },
                          properties: { modelData: buffer, hierarchy: hierarchy }
                      };
                      importSceneObject(newObj);
                  } catch (err) { console.error("FBX Parse Error", err); }
              } else if (isSTL) {
                   const loader = new STLLoader();
                   try {
                       const geometry = loader.parse(buffer);
                       const hierarchy: HierarchyNode[] = [{
                           id: `${objectId}_Geometry`,
                           name: 'Geometry',
                           type: 'mesh',
                           children: []
                       }];
                       const newObj: SceneObject = {
                           id: objectId,
                           name: file.name,
                           type: 'model',
                           subtype: 'stl',
                           transform: { ...DEFAULT_TRANSFORM, position: [0, 0, 0] },
                           properties: { modelData: buffer, hierarchy: hierarchy }
                       };
                       importSceneObject(newObj);
                   } catch (err) { console.error("STL Parse Error", err); }
              }
          }
      };

      if (isOBJ) {
          reader.readAsText(file);
      } else {
          reader.readAsArrayBuffer(file);
      }
  };

  const isLowPerformance = settings.performanceMode === 'low';

  return (
    <div className="w-full h-full bg-[#050505] relative group overflow-hidden">
      
      <RobustCanvas 
          isLowPerformance={isLowPerformance}
          cameraProps={{ position: [5, 5, 8], fov: 50 }}
      >
        {activeCameraId === 'editor' && <OrbitControls makeDefault />}
        <Suspense fallback={null}>
            <SceneContent />
        </Suspense>
      </RobustCanvas>
      
      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileImport} 
        className="hidden" 
        accept=".glb,.gltf,.obj,.fbx,.stl"
      />
      
      {/* Floating Add Button - Hide when rendering */}
      {!useStore.getState().renderState.isRendering && (
          <div className="absolute top-4 right-4 flex flex-col items-end z-40">
                 <div className="relative">
                     <button 
                        onClick={() => setShowAddMenu(!showAddMenu)}
                        className="w-12 h-12 bg-blue-600 hover:bg-blue-500 text-white rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95 border border-white/10 backdrop-blur-md"
                     >
                         <Plus size={24} />
                     </button>
                     
                     {showAddMenu && (
                         <div className="absolute top-14 right-0 bg-[#0f0f0f]/90 backdrop-blur-md border border-[#333] rounded-2xl shadow-2xl p-2 w-64 flex flex-col space-y-1 animate-fade-in z-50">
                             
                             <div className="text-[10px] font-bold text-gray-500 px-3 py-2 uppercase tracking-wider">Import</div>
                             <button onClick={() => { fileInputRef.current?.click(); setShowAddMenu(false); }} className="text-sm text-left px-3 py-2.5 hover:bg-white/10 rounded-xl text-gray-200 flex items-center transition-colors">
                                <Upload size={16} className="mr-3 text-blue-400" /> GLB / OBJ / FBX / STL
                             </button>

                             <div className="text-[10px] font-bold text-gray-500 px-3 py-2 uppercase tracking-wider mt-2">{t.light}</div>
                             <button onClick={() => {addSceneObject('light', 'point'); setShowAddMenu(false)}} className="text-sm text-left px-3 py-2.5 hover:bg-white/10 rounded-xl text-gray-200 flex items-center transition-colors">
                                <Lightbulb size={16} className="mr-3 text-yellow-400" /> {t.standard} (Point)
                             </button>
                             <button onClick={() => {addSceneObject('light', 'directional'); setShowAddMenu(false)}} className="text-sm text-left px-3 py-2.5 hover:bg-white/10 rounded-xl text-gray-200 flex items-center transition-colors">
                                <Sun size={16} className="mr-3 text-orange-400" /> {t.standard} (Dir)
                             </button>
                             <button onClick={() => {addSceneObject('light', 'volumetric'); setShowAddMenu(false)}} className="text-sm text-left px-3 py-2.5 hover:bg-white/10 rounded-xl text-gray-200 flex items-center transition-colors">
                                <Zap size={16} className="mr-3 text-purple-400" /> {t.volumetric}
                             </button>
                             
                             <div className="border-t border-[#333] my-2 mx-2"></div>
                             
                             <div className="text-[10px] font-bold text-gray-500 px-3 py-2 uppercase tracking-wider">Scene</div>
                             <button onClick={() => {addSceneObject('camera', 'perspective'); setShowAddMenu(false)}} className="text-sm text-left px-3 py-2.5 hover:bg-white/10 rounded-xl text-gray-200 flex items-center transition-colors">
                                <Video size={16} className="mr-3 text-green-400" /> {t.camera}
                             </button>
                             <button onClick={() => {addSceneObject('skybox'); setShowAddMenu(false)}} className="text-sm text-left px-3 py-2.5 hover:bg-white/10 rounded-xl text-gray-200 flex items-center transition-colors">
                                <Cloud size={16} className="mr-3 text-cyan-400" /> {t.skybox}
                             </button>
                         </div>
                     )}
                 </div>
                 
                 {/* Camera Switcher */}
                 <div className="mt-4 bg-[#0f0f0f]/80 backdrop-blur-md rounded-xl p-1 flex flex-col space-y-1 shadow-lg border border-[#333]">
                    <button 
                        onClick={() => setActiveCamera('editor')}
                        className={`p-3 rounded-lg hover:bg-white/10 transition-colors ${activeCameraId === 'editor' ? 'text-blue-500 bg-blue-500/10' : 'text-gray-400'}`}
                        title="Editor View"
                    >
                        <Video size={20} />
                    </button>
                 </div>
          </div>
      )}
    </div>
  );
};