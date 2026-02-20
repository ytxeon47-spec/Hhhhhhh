import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BoneDefinition, RIG_HIERARCHY, DEFAULT_TRANSFORM } from '../constants';
import { useStore } from '../store';
import { Transform } from '../types';
import * as THREE from 'three';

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
  
  return {
    position: [pos.x, pos.y, pos.z],
    rotation: [rot.x, rot.y, rot.z],
    scale: [scale.x, scale.y, scale.z]
  };
};

const Bone: React.FC<{ 
  definition: BoneDefinition; 
  selectedId: string | null;
  onSelect: (id: string) => void;
}> = ({ definition, selectedId, onSelect }) => {
  const groupRef = useRef<THREE.Group>(null);
  
  const animationData = useStore(s => s.animationData);
  const currentFrame = useStore(s => s.currentFrame);
  
  // Initial Rest Pose
  const initialPos = new THREE.Vector3(...definition.position);
  const initialRot = new THREE.Euler(...(definition.rotation || [0,0,0]));
  
  const isSelected = selectedId === definition.name;

  useFrame(() => {
    if (!groupRef.current) return;
    
    const track = animationData[definition.name];
    let animTransform = DEFAULT_TRANSFORM;
    
    if (track) {
        animTransform = interpolate(track, currentFrame);
    }
    
    if (track && Object.keys(track).length > 0) {
        groupRef.current.position.set(...animTransform.position);
        groupRef.current.rotation.set(...animTransform.rotation);
        groupRef.current.scale.set(...animTransform.scale);
    } else {
         groupRef.current.position.copy(initialPos);
         groupRef.current.rotation.copy(initialRot);
         groupRef.current.scale.set(1, 1, 1);
    }
  });

  const handlePointerDown = (e: any) => {
    e.stopPropagation();
    onSelect(definition.name);
  };

  return (
    <group ref={groupRef} name={definition.name}>
      <mesh 
        onClick={handlePointerDown}
        castShadow 
        receiveShadow
      >
        {definition.shape === 'box' && (
          <boxGeometry args={definition.dimensions} />
        )}
        {definition.shape === 'sphere' && (
          <sphereGeometry args={[definition.dimensions[0], 16, 16]} />
        )}
        {definition.shape === 'cylinder' && (
            <cylinderGeometry args={[definition.dimensions[0], definition.dimensions[0], definition.dimensions[1]]} />
        )}
        <meshStandardMaterial 
          color={isSelected ? '#ff9900' : definition.color} 
          roughness={0.5}
        />
        
        {isSelected && (
            <lineSegments>
                <edgesGeometry args={[new THREE.BoxGeometry(...definition.dimensions)]} />
                <lineBasicMaterial color="white" />
            </lineSegments>
        )}
      </mesh>

      {definition.children?.map(child => (
        <Bone 
          key={child.name} 
          definition={child} 
          selectedId={selectedId} 
          onSelect={onSelect}
        />
      ))}
    </group>
  );
};

export const Rig: React.FC = () => {
  const selectObject = useStore(s => s.selectObject);
  const selectedObjectId = useStore(s => s.selectedObjectId);

  return (
    <group>
        <Bone 
            definition={RIG_HIERARCHY}
            selectedId={selectedObjectId}
            onSelect={selectObject}
        />
    </group>
  );
};