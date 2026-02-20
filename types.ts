import { Vector3, Euler } from 'three';
import React from 'react';

// Fix for React Three Fiber elements and HTML elements not being recognized in JSX
declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elemName: string]: any;
    }
  }
}

export type BoneName = 
  | 'hips'
  | 'spine'
  | 'chest'
  | 'head'
  | 'shoulder_l' | 'arm_upper_l' | 'arm_lower_l' | 'hand_l'
  | 'shoulder_r' | 'arm_upper_r' | 'arm_lower_r' | 'hand_r'
  | 'leg_upper_l' | 'leg_lower_l' | 'foot_l'
  | 'leg_upper_r' | 'leg_lower_r' | 'foot_r';

export interface Transform {
  position: [number, number, number];
  rotation: [number, number, number]; // Euler angles in radians
  scale: [number, number, number];
}

// Map frame number to transform
export type Track = Record<number, Transform>;

// Map object ID (bone name or uuid) to its track
export type AnimationClip = Record<string, Track>;

export type EditorMode = 'select' | 'translate' | 'rotate' | 'scale';

export interface MaterialData {
  color: string;
  roughness: number;
  metalness: number;
  texture?: string; // Base64 string
}

export interface ProjectMetadata {
  id: string;
  name: string;
  created: number;
  lastModified: number;
  preview?: string;
  hasDefaultRig?: boolean; // Legacy flag: true for old projects, false for new
}

export type Language = 'en' | 'ru';
export type Theme = 'dark' | 'light';
export type PerformanceMode = 'high' | 'balanced' | 'low';

export interface AppSettings {
  theme: Theme;
  autosaveInterval: number; // in seconds
  cameraSensitivity: number;
  uiScale: number;
  language: Language;
  performanceMode: PerformanceMode;
}

export type SceneObjectType = 'light' | 'camera' | 'model' | 'skybox';

export interface HierarchyNode {
  id: string; // The full unique ID used for selection and animation mapping
  name: string; // The original name from the file (e.g., "Mixamorig_Hips")
  type: 'bone' | 'mesh' | 'group';
  children?: HierarchyNode[];
}

export interface SceneObject {
  id: string;
  name: string;
  type: SceneObjectType;
  subtype?: 'point' | 'directional' | 'volumetric' | 'perspective' | 'glb' | 'obj' | 'fbx' | 'stl';
  transform: Transform;
  properties: Record<string, any>; // Generic properties (color, intensity, fov, modelData, hierarchy, skybox props)
  materials?: Record<string, MaterialData>; // Map mesh name to material
}

export interface ProjectState {
  version: number;
  metadata: ProjectMetadata;
  duration: number; // total frames
  fps: number;
  camera: {
    position: [number, number, number];
    target: [number, number, number];
  };
  animationData: AnimationClip;
  sceneObjects: SceneObject[];
}

export type AppScreen = 'start' | 'editor' | 'projects' | 'settings';

// --- RENDER SYSTEM TYPES ---

export type RenderMode = 'animation' | 'still' | 'random';
export type RenderFormat = 'png' | 'jpg';
export type AspectRatio = '16:9' | '1:1' | '4:5';

export interface RenderResult {
    id: string;
    timestamp: number;
    mode: RenderMode;
    data: string[]; // Array of base64 images
    metadata: {
        frameCount: number;
        resolution: { width: number, height: number };
        projectName: string;
    };
}

export interface RenderState {
    isOpen: boolean;
    isRendering: boolean;
    progress: number; // 0 to 100
    currentRenderFrame: number;
    mode: RenderMode;
    format: RenderFormat;
    aspectRatio: AspectRatio;
    results: RenderResult[];
}