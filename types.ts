
export enum Emotion {
  HAPPY = '행복해요',
  CALM = '평온해요',
  TIRED = '지쳤어요',
  ANXIOUS = '불안해요',
  SAD = '우울해요'
}

export type VillageItemType = 'house' | 'lamp' | 'tree' | 'bridge' | 'bench';

export interface VillageItem {
  id: string;
  type: VillageItemType;
  name: string;
  description: string;
  cost: number;
  isRestored: boolean;
  x: number; // percentage (0-100)
  y: number; // percentage (0-100)
}

export interface Task {
  id: string;
  title: string;
  isCompleted: boolean;
  difficulty: 'easy' | 'medium' | 'hard';
  durationSeconds: number; 
}

export interface StudyLog {
  date: string; // ISO string YYYY-MM-DD
  durationSeconds: number;
}

export interface UserState {
  name: string;
  sproutPoints: number; // Currency to restore village
  villageItems: VillageItem[];
  studyLogs: StudyLog[];
  todayEmotion: Emotion | null;
  streak: number;
}

export interface Plant {
  id: number | string;
  type: 'flower' | 'tree' | 'grass' | 'sprout';
  x: number;
  y: number;
  stage: number;
  color: string;
}