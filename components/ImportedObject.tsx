import React, { useEffect, useRef, useState } from 'react';
import { useFrame, useThree, createPortal } from '@react-three/fiber';
import { useStore } from '../store';
import { SceneObject, Transform } from '../types';
import * as THREE from 'three';
// @ts-ignore
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
// @ts-ignore
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
// @ts-ignore
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
// @ts-ignore
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { DEFAULT_TRANSFORM, DEFAULT_MATERIAL } from '../constants';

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
    if (frames[i] > frame) { nextFrame = frames[i]; break; }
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

export const ImportedObject: React.FC<{ 
    obj: SceneObject; 
    isSelected: boolean; 
    onSelect: (id: string) => void;
}> = ({ obj, isSelected, onSelect }) => {
    const groupRef = useRef<THREE.Group>(null);
    const [model, setModel] = useState<THREE.Group | null>(null);
    const [bones, setBones] = useState<THREE.Bone[]>([]);
    const [rigScale, setRigScale] = useState(1);
    
    const animationData = useStore(s => s.animationData);
    const currentFrame = useStore(s => s.currentFrame);
    const isRendering = useStore(s => s.renderState.isRendering);
    const textureCache = useRef<Record<string, THREE.Texture>>({});

    useEffect(() => {
        if (!obj.properties.modelData) return;
        
        const loadModel = () => {
             const handleResult = (result: any) => {
                let loadedScene = result.scene || result;
                
                // STL returns Geometry, need to wrap
                if (obj.subtype === 'stl' && (result.isBufferGeometry || result.isGeometry)) {
                     const mesh = new THREE.Mesh(result, new THREE.MeshStandardMaterial({ color: '#888', side: THREE.DoubleSide }));
                     mesh.name = "Geometry";
                     const group = new THREE.Group();
                     group.add(mesh);
                     loadedScene = group;
                }

                const foundBones: THREE.Bone[] = [];
                const boneNames = new Set<string>();

                loadedScene.traverse((child: any) => {
                    if (child.isMesh) {
                        child.castShadow = true;
                        child.receiveShadow = true;
                        child.frustumCulled = false; 

                        if (!child.name) child.name = `Mesh_${child.id}`;

                        if (child.material) {
                            child.material.side = THREE.DoubleSide;
                        }

                        if (obj.subtype !== 'glb' && obj.subtype !== 'fbx') {
                             const initialMat = new THREE.MeshStandardMaterial({ 
                                color: DEFAULT_MATERIAL.color, 
                                roughness: DEFAULT_MATERIAL.roughness, 
                                metalness: DEFAULT_MATERIAL.metalness,
                                side: THREE.DoubleSide
                            });
                            child.material = initialMat;
                        }
                    }

                    // Strict Rig Detection: Only consider actual Bones or objects commonly used as bones in rig structures
                    if (child.isBone) {
                        foundBones.push(child);
                        boneNames.add(child.name);
                    }
                    
                    // Naming Convention enforcement for stability
                    if (child.name) {
                        child.userData.originalName = child.name;
                        // Prefix to avoid collisions
                        child.name = `${obj.id}_${child.name}`;
                    }
                });
                
                // Calculate scene bounds for auto-scaling
                const box = new THREE.Box3().setFromObject(loadedScene);
                const size = new THREE.Vector3();
                box.getSize(size);
                const maxDim = Math.max(size.x, size.y, size.z);
                
                // Optimized rig visual scale: distinct but not overwhelming
                setRigScale(maxDim > 0 ? maxDim * 0.03 : 0.05);

                setBones(foundBones);
                setModel(loadedScene);
             };

             if (obj.subtype === 'glb') {
                 new GLTFLoader().parse(obj.properties.modelData, '', handleResult, (e:any)=>console.error(e));
             } else if (obj.subtype === 'obj') {
                 const group = new OBJLoader().parse(obj.properties.modelData);
                 handleResult(group);
             } else if (obj.subtype === 'fbx') {
                 try {
                    const group = new FBXLoader().parse(obj.properties.modelData, '');
                    handleResult(group);
                 } catch(e) { console.error(e); }
             } else if (obj.subtype === 'stl') {
                 try {
                    const geom = new STLLoader().parse(obj.properties.modelData);
                    handleResult(geom);
                 } catch(e) { console.error(e); }
             }
        };
        loadModel();
    }, [obj.properties.modelData, obj.subtype, obj.id]);

    // Apply Materials Override
    useEffect(() => {
        if (!model || !obj.materials) return;
        model.traverse((child: any) => {
            if (child.isMesh) {
                 const cleanName = child.name.replace(`${obj.id}_`, '');
                 const matData = obj.materials?.[cleanName];
                 
                 if (matData && child.material) {
                     if (!child.userData.hasClonedMat) {
                         child.material = child.material.clone();
                         child.userData.hasClonedMat = true;
                     }

                     if (child.material.color) child.material.color.set(matData.color);
                     if (child.material.roughness !== undefined) child.material.roughness = matData.roughness;
                     if (child.material.metalness !== undefined) child.material.metalness = matData.metalness;
                     
                     if (matData.texture) {
                        if (!textureCache.current[matData.texture]) {
                            const loader = new THREE.TextureLoader();
                            const tex = loader.load(matData.texture);
                            tex.flipY = false;
                            tex.colorSpace = THREE.SRGBColorSpace;
                            textureCache.current[matData.texture] = tex;
                        }
                        child.material.map = textureCache.current[matData.texture];
                        child.material.needsUpdate = true;
                     }
                     child.material.side = THREE.DoubleSide;
                 }
            }
        });
    }, [obj.materials, model, obj.id]);

    useFrame(() => {
        if (!groupRef.current) return;
        
        // Root Transform
        const track = animationData[obj.id];
        let transform = obj.transform;
        if (track) transform = interpolate(track, currentFrame);
        
        groupRef.current.position.set(...transform.position);
        groupRef.current.rotation.set(...transform.rotation);
        groupRef.current.scale.set(...transform.scale);
        
        // Hierarchy & Bones Animation
        if (model) {
             model.traverse((child) => {
                 const nodeTrack = animationData[child.name];
                 if (nodeTrack) {
                     const anim = interpolate(nodeTrack, currentFrame);
                     child.position.set(...anim.position);
                     child.rotation.set(...anim.rotation);
                     child.scale.set(...anim.scale);
                 }
             });
        }
    });

    const handleClick = (e: any) => {
        e.stopPropagation();
        const hit = e.object;
        
        // Handle Bone Selection
        if (hit.userData.isBoneHelper) {
             onSelect(hit.userData.boneName);
        } else if (hit.name && hit.name.startsWith(obj.id)) {
            onSelect(hit.name);
        } else {
            onSelect(obj.id);
        }
    };

    return (
        <group ref={groupRef} name={obj.id} onClick={handleClick}>
             {model && <primitive object={model} />}
             
             {/* Robust Rig Visualization: White Spheres with Black Outline - Hidden during render */}
             {!isRendering && bones.map((bone, i) => createPortal(
                 <group scale={[rigScale, rigScale, rigScale]}>
                     {/* Control Point (Interactive) */}
                     <mesh 
                        userData={{ isBoneHelper: true, boneName: bone.name }}
                        onClick={(e) => { e.stopPropagation(); onSelect(bone.name); }}
                     >
                         <sphereGeometry args={[1, 16, 16]} />
                         <meshBasicMaterial 
                            color="#ffffff" 
                            toneMapped={false}
                            depthTest={false}
                         />
                     </mesh>
                     {/* Outline (Visual, slightly larger, BackSide) */}
                     <mesh>
                         <sphereGeometry args={[1.3, 16, 16]} />
                         <meshBasicMaterial 
                            color="#000000" 
                            side={THREE.BackSide}
                            depthTest={false}
                            toneMapped={false}
                         />
                     </mesh>
                 </group>,
                 bone
             ))}

             {!isRendering && isSelected && (
                <mesh rotation={[0,0,0]}>
                    <boxGeometry args={[1, 1, 1]} />
                    <meshBasicMaterial color="#3b82f6" wireframe transparent opacity={0.3} />
                </mesh>
             )}
        </group>
    );
};