import { create } from 'zustand';
import { AnimationClip, EditorMode, Transform, BoneName, ProjectState, ProjectMetadata, AppScreen, AppSettings, SceneObject, SceneObjectType, Language, Theme, MaterialData, RenderState, RenderMode, RenderResult, RenderFormat, AspectRatio } from './types';
import { INITIAL_DURATION, DEFAULT_TRANSFORM } from './constants';

const STORAGE_PREFIX = 'prismalite_proj_';
const INDEX_KEY = 'prismalite_index';
const SETTINGS_KEY = 'prismalite_settings';
const CURRENT_VERSION = 3.1;

interface AppState {
  // Navigation & UI
  currentScreen: AppScreen;
  isDirty: boolean; 
  settings: AppSettings;
  
  // Project Management
  projectList: ProjectMetadata[];
  currentProjectId: string | null;
  
  // Editor State
  metadata: ProjectMetadata;
  currentFrame: number;
  totalFrames: number;
  isPlaying: boolean;
  selectedObjectId: string | null; 
  editorMode: EditorMode;
  animationData: AnimationClip;
  sceneObjects: SceneObject[];
  activeCameraId: string | 'editor';

  // Render State
  renderState: RenderState;

  // Actions
  setScreen: (screen: AppScreen) => void;
  
  // Editor Actions
  setFrame: (frame: number) => void;
  setPlaying: (playing: boolean) => void;
  selectObject: (id: string | null) => void;
  setEditorMode: (mode: EditorMode) => void;
  updateObjectTransform: (id: string, transform: Partial<Transform>, isAutoKey: boolean) => void;
  updateObjectProperty: (id: string, key: string, value: any) => void;
  updateObjectMaterial: (objectId: string, meshName: string, material: Partial<MaterialData>) => void;
  addKeyframe: () => void;
  deleteKeyframe: () => void;
  
  // Scene Actions
  addSceneObject: (type: SceneObjectType, subtype?: string) => void;
  importSceneObject: (obj: SceneObject) => void;
  removeSceneObject: (id: string) => void;
  setActiveCamera: (id: string | 'editor') => void;

  // Render Actions
  toggleRenderPanel: (isOpen: boolean) => void;
  setRenderMode: (mode: RenderMode) => void;
  setRenderFormat: (format: RenderFormat) => void;
  setRenderAspectRatio: (ratio: AspectRatio) => void;
  startRender: () => void;
  cancelRender: () => void;
  updateRenderProgress: (frame: number, progress: number) => void;
  completeRender: (data: string[]) => void;

  // Project Actions
  createNewProject: () => void;
  loadProject: (id: string) => void;
  saveProject: (asNew?: boolean, newName?: string) => void;
  deleteProject: (id: string) => void;
  duplicateProject: (id: string) => void;
  renameProject: (id: string, name: string) => void;
  
  // System
  loadSettings: () => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  checkAutosave: () => void;
}

const DEFAULT_METADATA: ProjectMetadata = {
    id: 'temp',
    name: 'Untitled Project',
    created: Date.now(),
    lastModified: Date.now(),
    hasDefaultRig: false
};

const DEFAULT_SETTINGS: AppSettings = {
    theme: 'dark',
    autosaveInterval: 60,
    cameraSensitivity: 1,
    uiScale: 1,
    language: 'en',
    performanceMode: 'high'
};

const DEFAULT_RENDER_STATE: RenderState = {
    isOpen: false,
    isRendering: false,
    progress: 0,
    currentRenderFrame: 0,
    mode: 'animation',
    format: 'png',
    aspectRatio: '16:9',
    results: []
};

export const useStore = create<AppState>((set, get) => ({
  // --- Init State ---
  currentScreen: 'start',
  isDirty: false,
  settings: DEFAULT_SETTINGS,
  
  projectList: [],
  currentProjectId: null,
  
  metadata: DEFAULT_METADATA,
  currentFrame: 0,
  totalFrames: INITIAL_DURATION,
  isPlaying: false,
  selectedObjectId: null,
  editorMode: 'translate',
  animationData: {},
  sceneObjects: [],
  activeCameraId: 'editor',

  renderState: DEFAULT_RENDER_STATE,

  // --- Navigation ---
  setScreen: (screen) => set({ currentScreen: screen }),

  // --- Editor Actions ---
  setFrame: (frame) => set({ currentFrame: Math.max(0, Math.min(frame, get().totalFrames)) }),
  
  setPlaying: (playing) => set({ isPlaying: playing }),
  
  selectObject: (id) => set({ selectedObjectId: id }),
  
  setEditorMode: (mode) => set({ editorMode: mode }),
  
  updateObjectTransform: (id, newTransform, isAutoKey: boolean) => {
    if (isAutoKey) {
      const { currentFrame, animationData, sceneObjects } = get();
      const objectTrack = animationData[id] || {};
      const prevVal = objectTrack[currentFrame] || DEFAULT_TRANSFORM;
      
      const updatedVal = { ...prevVal, ...newTransform };

      const newAnimationData = {
        ...animationData,
        [id]: { ...objectTrack, [currentFrame]: updatedVal }
      };

      // Also update base transform if it's a scene object (root object)
      let newSceneObjects = sceneObjects;
      const objIndex = sceneObjects.findIndex(o => o.id === id);
      if (objIndex >= 0) {
          newSceneObjects = [...sceneObjects];
          newSceneObjects[objIndex] = {
              ...newSceneObjects[objIndex],
              transform: { ...newSceneObjects[objIndex].transform, ...newTransform }
          };
      }
      
      set({ animationData: newAnimationData, sceneObjects: newSceneObjects, isDirty: true });
    }
  },

  updateObjectProperty: (id, key, value) => {
      const { sceneObjects } = get();
      const newSceneObjects = sceneObjects.map(obj => {
          if (obj.id === id) {
              return { ...obj, properties: { ...obj.properties, [key]: value } };
          }
          return obj;
      });
      set({ sceneObjects: newSceneObjects, isDirty: true });
  },

  updateObjectMaterial: (objectId, meshName, materialUpdate) => {
      const { sceneObjects } = get();
      const newSceneObjects = sceneObjects.map(obj => {
          if (obj.id === objectId) {
              const currentMats = obj.materials || {};
              const currentMat = currentMats[meshName] || { color: '#cccccc', roughness: 0.6, metalness: 0.1 };
              
              return {
                  ...obj,
                  materials: {
                      ...currentMats,
                      [meshName]: { ...currentMat, ...materialUpdate }
                  }
              };
          }
          return obj;
      });
      set({ sceneObjects: newSceneObjects, isDirty: true });
  },

  addKeyframe: () => {
    const { selectedObjectId, currentFrame, animationData } = get();
    if (!selectedObjectId) return;
    
    const track = animationData[selectedObjectId] || {};
    
    set((state) => ({
        animationData: {
            ...state.animationData,
            [selectedObjectId]: {
                ...track,
                [currentFrame]: track[currentFrame] || DEFAULT_TRANSFORM
            }
        },
        isDirty: true
    }));
  },

  deleteKeyframe: () => {
    const { selectedObjectId, currentFrame, animationData } = get();
    if (!selectedObjectId) return;

    const track = { ...animationData[selectedObjectId] };
    delete track[currentFrame];

    set({
      animationData: { ...animationData, [selectedObjectId]: track },
      isDirty: true
    });
  },

  // --- Scene Actions ---
  addSceneObject: (type, subtype) => {
      const id = crypto.randomUUID();
      const existingSkybox = get().sceneObjects.find(o => o.type === 'skybox');
      
      // Prevent multiple skyboxes
      if (type === 'skybox' && existingSkybox) {
          set({ selectedObjectId: existingSkybox.id });
          return;
      }

      const newObj: SceneObject = {
          id,
          name: type === 'skybox' ? 'Skybox' : `${type}_${get().sceneObjects.length + 1}`,
          type,
          subtype: subtype as any,
          transform: { ...DEFAULT_TRANSFORM, position: [0, 2, 0] },
          properties: {
              color: '#ffffff',
              intensity: 1,
              range: 10,
              fov: 50,
              // Skybox defaults
              elevation: 0.5,
              azimuth: 0.25,
              turbidity: 10,
              rayleigh: 3,
              exposure: 0.5
          }
      };

      if (type === 'camera') {
          newObj.transform.position = [0, 2, 5];
      }
      
      set(state => ({
          sceneObjects: [...state.sceneObjects, newObj],
          selectedObjectId: id,
          isDirty: true
      }));
  },

  importSceneObject: (obj: SceneObject) => {
      set(state => ({
          sceneObjects: [...state.sceneObjects, obj],
          selectedObjectId: obj.id,
          isDirty: true
      }));
  },

  removeSceneObject: (id) => {
      const { activeCameraId } = get();
      set(state => ({
          sceneObjects: state.sceneObjects.filter(o => o.id !== id),
          selectedObjectId: null,
          isDirty: true,
          activeCameraId: activeCameraId === id ? 'editor' : activeCameraId
      }));
  },

  setActiveCamera: (id) => set({ activeCameraId: id }),

  // --- Render Actions ---
  toggleRenderPanel: (isOpen) => set(s => ({ renderState: { ...s.renderState, isOpen } })),

  setRenderMode: (mode) => set(s => ({ renderState: { ...s.renderState, mode } })),

  setRenderFormat: (format) => set(s => ({ renderState: { ...s.renderState, format } })),

  setRenderAspectRatio: (ratio) => set(s => ({ renderState: { ...s.renderState, aspectRatio: ratio } })),

  startRender: () => set(s => ({ 
    renderState: { 
        ...s.renderState, 
        isRendering: true, 
        progress: 0,
        currentRenderFrame: s.renderState.mode === 'animation' ? 0 : s.currentFrame 
    },
    isPlaying: false,
    selectedObjectId: null // Deselect to hide gizmos immediately
  })),

  cancelRender: () => set(s => ({ renderState: { ...s.renderState, isRendering: false, progress: 0 } })),

  updateRenderProgress: (frame, progress) => set(s => ({ 
      renderState: { ...s.renderState, currentRenderFrame: frame, progress } 
  })),

  completeRender: (data) => set(s => {
      const result: RenderResult = {
          id: crypto.randomUUID(),
          timestamp: Date.now(),
          mode: s.renderState.mode,
          data,
          metadata: {
              frameCount: data.length,
              resolution: { width: 1920, height: 1080 }, // Placeholder
              projectName: s.metadata.name
          }
      };
      return {
          renderState: { 
              ...s.renderState, 
              isRendering: false, 
              progress: 100, 
              results: [result, ...s.renderState.results] 
          }
      };
  }),

  // --- Project Management ---

  loadSettings: () => {
      const saved = localStorage.getItem(SETTINGS_KEY);
      let parsed: any = {};
      try {
          parsed = saved ? JSON.parse(saved) : {};
      } catch(e) {
          console.error("Failed to parse settings", e);
      }
      
      if (!parsed || typeof parsed !== 'object') {
          parsed = {};
      }
      
      const settings: AppSettings = {
          theme: parsed.theme === 'light' ? 'light' : 'dark',
          autosaveInterval: typeof parsed.autosaveInterval === 'number' ? parsed.autosaveInterval : DEFAULT_SETTINGS.autosaveInterval,
          cameraSensitivity: typeof parsed.cameraSensitivity === 'number' ? parsed.cameraSensitivity : DEFAULT_SETTINGS.cameraSensitivity,
          uiScale: typeof parsed.uiScale === 'number' ? parsed.uiScale : DEFAULT_SETTINGS.uiScale,
          language: ['en', 'ru'].includes(parsed.language) ? parsed.language : 'en',
          performanceMode: parsed.performanceMode || 'high'
      };
      
      const indexJson = localStorage.getItem(INDEX_KEY);
      let projectList = [];
      try {
          const loaded = indexJson ? JSON.parse(indexJson) : [];
          projectList = Array.isArray(loaded) ? loaded : [];
      } catch(e) {
          console.error("Failed to parse project list", e);
      }
      
      set({ settings, projectList });
  },

  updateSettings: (newSettings) => {
      const updated = { ...get().settings, ...newSettings };
      set({ settings: updated });
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
  },

  createNewProject: () => {
      const id = crypto.randomUUID();
      const metadata: ProjectMetadata = {
          id,
          name: 'New Project',
          created: Date.now(),
          lastModified: Date.now(),
          hasDefaultRig: false 
      };
      
      set({
          currentProjectId: id,
          metadata,
          animationData: {},
          sceneObjects: [],
          currentFrame: 0,
          totalFrames: 100,
          selectedObjectId: null,
          isDirty: true,
          currentScreen: 'editor',
          activeCameraId: 'editor',
          renderState: DEFAULT_RENDER_STATE
      });
  },

  saveProject: (asNew = false, newName) => {
      const state = get();
      let metadata = { ...state.metadata };
      
      if (asNew) {
          metadata.id = crypto.randomUUID();
          metadata.created = Date.now();
      }
      
      if (newName) {
          metadata.name = newName;
      }
      
      metadata.lastModified = Date.now();
      
      const projectState: ProjectState = {
          version: CURRENT_VERSION,
          metadata,
          duration: state.totalFrames,
          fps: 30,
          camera: { position: [3, 3, 5], target: [0, 0, 0] }, 
          animationData: state.animationData,
          sceneObjects: state.sceneObjects
      };

      try {
        localStorage.setItem(STORAGE_PREFIX + metadata.id, JSON.stringify(projectState));
        
        const existingIndex = state.projectList.filter(p => p.id !== metadata.id);
        const newIndex = [metadata, ...existingIndex];
        localStorage.setItem(INDEX_KEY, JSON.stringify(newIndex));
        
        set({ 
            metadata, 
            currentProjectId: metadata.id, 
            projectList: newIndex, 
            isDirty: false 
        });
      } catch (e) {
        console.error("Failed to save project - likely quota exceeded", e);
        alert("Failed to save project. The project size might be too large for local storage.");
      }
  },

  loadProject: (id: string) => {
      const json = localStorage.getItem(STORAGE_PREFIX + id);
      if (!json) {
          console.error("Project not found");
          return;
      }
      
      try {
          const project = JSON.parse(json) as ProjectState;
          
          const isLegacy = !project.metadata.hasOwnProperty('hasDefaultRig') || (project.version && project.version < 3);
          const hasDefaultRig = isLegacy ? true : !!project.metadata.hasDefaultRig;

          const metadata = { ...project.metadata, hasDefaultRig };

          set({
              currentProjectId: id,
              metadata: metadata,
              totalFrames: project.duration,
              animationData: project.animationData,
              sceneObjects: project.sceneObjects || [], 
              currentFrame: 0,
              selectedObjectId: null,
              isDirty: false,
              currentScreen: 'editor',
              renderState: DEFAULT_RENDER_STATE
          });
      } catch (e) {
          console.error("Failed to parse project", e);
      }
  },
  
  deleteProject: (id) => {
      localStorage.removeItem(STORAGE_PREFIX + id);
      const newIndex = get().projectList.filter(p => p.id !== id);
      localStorage.setItem(INDEX_KEY, JSON.stringify(newIndex));
      set({ projectList: newIndex });
  },

  duplicateProject: (id) => {
      const json = localStorage.getItem(STORAGE_PREFIX + id);
      if (!json) return;
      
      const project = JSON.parse(json) as ProjectState;
      const newId = crypto.randomUUID();
      const newMetadata = {
          ...project.metadata,
          id: newId,
          name: project.metadata.name + ' (Copy)',
          created: Date.now(),
          lastModified: Date.now()
      };
      
      const newProject = { ...project, metadata: newMetadata };
      
      localStorage.setItem(STORAGE_PREFIX + newId, JSON.stringify(newProject));
      
      const newIndex = [newMetadata, ...get().projectList];
      localStorage.setItem(INDEX_KEY, JSON.stringify(newIndex));
      set({ projectList: newIndex });
  },
  
  renameProject: (id, name) => {
      const json = localStorage.getItem(STORAGE_PREFIX + id);
      if(!json) return;
      
      const project = JSON.parse(json) as ProjectState;
      project.metadata.name = name;
      project.metadata.lastModified = Date.now();
      
      localStorage.setItem(STORAGE_PREFIX + id, JSON.stringify(project));
      
      const newIndex = get().projectList.map(p => p.id === id ? project.metadata : p);
      localStorage.setItem(INDEX_KEY, JSON.stringify(newIndex));
      set({ projectList: newIndex });
  },

  checkAutosave: () => {
      const { isDirty, currentProjectId, saveProject, settings } = get();
      if (settings.performanceMode === 'low') {
        // Reduced frequency in low mode
      }
      if (isDirty && currentProjectId) {
          saveProject(false); 
          console.log("Autosaved");
      }
  }
}));