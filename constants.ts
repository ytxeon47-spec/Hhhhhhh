import { BoneName, Transform, Language, Theme, MaterialData } from './types';

export const INITIAL_DURATION = 100;
export const FPS = 30;

export const DEFAULT_TRANSFORM: Transform = {
  position: [0, 0, 0],
  rotation: [0, 0, 0],
  scale: [1, 1, 1],
};

export const DEFAULT_MATERIAL: MaterialData = {
  color: '#cccccc',
  roughness: 0.6,
  metalness: 0.1
};

export const THEME_COLORS = {
  dark: {
    bg: '#050505', // OLED Black
    panel: '#0f0f0f', // Very dark grey
    panelHover: '#1a1a1a',
    border: '#2a2a2a',
    text: '#ffffff',
    textMuted: '#888888',
    accent: '#3b82f6', // Modern Blue
    accentHover: '#2563eb',
    inputBg: '#161616',
    activeTab: '#1c1c1c'
  },
  light: {
    bg: '#f8fafc', 
    panel: '#ffffff',
    panelHover: '#f1f5f9', 
    border: '#e2e8f0', 
    text: '#0f172a', 
    textMuted: '#64748b', 
    accent: '#0ea5e9', // Sky Blue
    accentHover: '#0284c7',
    inputBg: '#f1f5f9',
    activeTab: '#e2e8f0'
  }
};

export const TRANSLATIONS: Record<Language, Record<string, string>> = {
  en: {
    newProject: "New Project",
    continue: "Continue",
    projects: "Projects",
    settings: "Settings",
    exit: "Exit",
    save: "Save",
    saveAs: "Save As",
    file: "File",
    edit: "Edit",
    view: "View",
    help: "Help",
    advancedMode: "Advanced Tools", 
    create: "Create",
    cancel: "Cancel",
    delete: "Delete",
    rename: "Rename",
    duplicate: "Duplicate",
    theme: "Theme",
    language: "Language",
    about: "Credits",
    properties: "Properties",
    outliner: "Outliner",
    timeline: "Timeline",
    light: "Light",
    camera: "Camera",
    add: "Add",
    standard: "Standard",
    volumetric: "Volumetric",
    reset: "Reset Defaults",
    autosave: "Autosave",
    uiScale: "UI Scale",
    confirmTitle: "Save Changes?",
    confirmMsg: "You have unsaved changes.",
    confirmYes: "Confirm",
    confirmNo: "Discard",
    uiMode: "UI Mode",
    mobile: "Mobile",
    desktop: "Desktop",
    performance: "Performance",
    creditsTitle: "Created by Maksim (Maksimstuff)",
    creditsDesc: "Concept, design and specification of FrameForge Studio series.",
    material: "Material",
    texture: "Texture",
    upload: "Upload",
    remove: "Remove",
    skybox: "Skybox",
    preset: "Preset",
    brightness: "Brightness",
    optimizeMobile: "Optimize for Low-End/Mobile",
    startupTitle: "Development Notice",
    startupMessage: "FrameForge Studio is still in an early development stage.\nThe software is stable, but some core features — including final animation rendering — are not yet implemented.\nThey will be added soon.\n\nMade with love,\nMaxim\n\nNews & updates: @frameforgestudio\n\nIf you experience any bugs or visual glitches, they will be fixed in upcoming patches."
  },
  ru: {
    newProject: "Новый проект",
    continue: "Продолжить",
    projects: "Проекты",
    settings: "Настройки",
    exit: "Выход",
    save: "Сохранить",
    saveAs: "Сохранить как",
    file: "Файл",
    edit: "Правка",
    view: "Вид",
    help: "Помощь",
    advancedMode: "Инструменты",
    create: "Создать",
    cancel: "Отмена",
    delete: "Удалить",
    rename: "Переименовать",
    duplicate: "Дублировать",
    theme: "Тема",
    language: "Язык",
    about: "Авторы",
    properties: "Свойства",
    outliner: "Структура",
    timeline: "Таймлайн",
    light: "Свет",
    camera: "Камера",
    add: "Добавить",
    standard: "Стандартный",
    volumetric: "Объемный",
    reset: "Сброс",
    autosave: "Автосохранение",
    uiScale: "Масштаб",
    confirmTitle: "Сохранить изменения?",
    confirmMsg: "У вас есть несохраненные изменения.",
    confirmYes: "Да",
    confirmNo: "Нет",
    uiMode: "Режим интерфейса",
    mobile: "Мобильный",
    desktop: "ПК",
    performance: "Производительность",
    creditsTitle: "Создано Maksim (Maksimstuff)",
    creditsDesc: "Концепция, дизайн и спецификация серии FrameForge Studio.",
    material: "Материал",
    texture: "Текстура",
    upload: "Загрузить",
    remove: "Удалить",
    skybox: "Небо",
    preset: "Пресет",
    brightness: "Яркость",
    optimizeMobile: "Оптимизация для мобильных",
    startupTitle: "Информация о разработке",
    startupMessage: "FrameForge Studio находится на ранней стадии разработки.\nПрограмма стабильна, но некоторые функции — включая финальный рендеринг анимации — еще не реализованы.\nОни будут добавлены в ближайшее время.\n\nСделано с любовью,\nМаксим\n\nНовости и обновления: @frameforgestudio\n\nЕсли вы столкнетесь с ошибками или визуальными глюками, они будут исправлены в ближайших патчах."
  }
};

// Hierarchical definition for recursive rendering (Legacy)
export interface BoneDefinition {
  name: BoneName;
  position: [number, number, number];
  rotation?: [number, number, number]; // Initial rest pose rotation
  children?: BoneDefinition[];
  shape: 'box' | 'sphere' | 'cylinder';
  dimensions: [number, number, number];
  color: string;
}

export const RIG_HIERARCHY: BoneDefinition = {
  name: 'hips',
  position: [0, 1.1, 0],
  shape: 'box',
  dimensions: [0.3, 0.15, 0.2],
  color: '#2563eb', // Blue hips
  children: [
    {
      name: 'spine',
      position: [0, 0.15, 0],
      shape: 'box',
      dimensions: [0.2, 0.3, 0.18],
      color: '#3b82f6',
      children: [
        {
          name: 'chest',
          position: [0, 0.3, 0],
          shape: 'box',
          dimensions: [0.35, 0.3, 0.2],
          color: '#60a5fa',
          children: [
            {
              name: 'head',
              position: [0, 0.35, 0],
              shape: 'box',
              dimensions: [0.2, 0.25, 0.22],
              color: '#93c5fd',
            },
            // Left Arm
            {
              name: 'shoulder_l',
              position: [0.22, 0.1, 0],
              shape: 'sphere',
              dimensions: [0.08, 0.08, 0.08],
              color: '#dbeafe',
              children: [
                {
                  name: 'arm_upper_l',
                  position: [0.05, -0.15, 0],
                  shape: 'box',
                  dimensions: [0.1, 0.35, 0.1],
                  color: '#eff6ff',
                  children: [
                    {
                      name: 'arm_lower_l',
                      position: [0, -0.35, 0],
                      shape: 'box',
                      dimensions: [0.09, 0.3, 0.09],
                      color: '#ffffff',
                      children: [
                         {
                           name: 'hand_l',
                           position: [0, -0.3, 0],
                           shape: 'box',
                           dimensions: [0.1, 0.15, 0.05],
                           color: '#fcd34d'
                         }
                      ]
                    }
                  ]
                }
              ]
            },
            // Right Arm
            {
              name: 'shoulder_r',
              position: [-0.22, 0.1, 0],
              shape: 'sphere',
              dimensions: [0.08, 0.08, 0.08],
              color: '#dbeafe',
              children: [
                {
                  name: 'arm_upper_r',
                  position: [-0.05, -0.15, 0],
                  shape: 'box',
                  dimensions: [0.1, 0.35, 0.1],
                  color: '#eff6ff',
                  children: [
                    {
                      name: 'arm_lower_r',
                      position: [0, -0.35, 0],
                      shape: 'box',
                      dimensions: [0.09, 0.3, 0.09],
                      color: '#ffffff',
                      children: [
                        {
                           name: 'hand_r',
                           position: [0, -0.3, 0],
                           shape: 'box',
                           dimensions: [0.1, 0.15, 0.05],
                           color: '#fcd34d'
                         }
                      ]
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    // Legs
    {
      name: 'leg_upper_l',
      position: [0.1, -0.1, 0],
      shape: 'box',
      dimensions: [0.12, 0.45, 0.12],
      color: '#1d4ed8',
      children: [
        {
          name: 'leg_lower_l',
          position: [0, -0.45, 0],
          shape: 'box',
          dimensions: [0.1, 0.45, 0.1],
          color: '#1e40af',
          children: [
            {
              name: 'foot_l',
              position: [0, -0.45, 0.05],
              shape: 'box',
              dimensions: [0.1, 0.1, 0.25],
              color: '#172554'
            }
          ]
        }
      ]
    },
    {
      name: 'leg_upper_r',
      position: [-0.1, -0.1, 0],
      shape: 'box',
      dimensions: [0.12, 0.45, 0.12],
      color: '#1d4ed8',
      children: [
        {
          name: 'leg_lower_r',
          position: [0, -0.45, 0],
          shape: 'box',
          dimensions: [0.1, 0.45, 0.1],
          color: '#1e40af',
          children: [
            {
              name: 'foot_r',
              position: [0, -0.45, 0.05],
              shape: 'box',
              dimensions: [0.1, 0.1, 0.25],
              color: '#172554'
            }
          ]
        }
      ]
    }
  ]
};