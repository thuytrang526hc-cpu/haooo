export type ScreenId =
  | 'home'
  | 'mindmap'
  | 'light'
  | 'sound'
  | 'heat'
  | 'arena'
  | 'certificate';

export type EnergyTopic = 'light' | 'sound' | 'heat';

export interface ArenaQuestion {
  id: number;
  topic: EnergyTopic;
  question: string;
  options: { key: string; text: string }[];
  correctKey: string;
  explanation: string;
}

export interface StudentRecord {
  id: string;
  studentName: string;
  studentClass: string;
  totalScore: number;
  arenaCorrectFirstTry: number;
  arenaTotal: number;
  crystalsCount: number;
  rankTitle: string;
  completedAt: string;
}

export interface TeacherSettings {
  timerEnabled: boolean;
  timerSeconds: number;
  presentationMode: boolean;
  enabledMissions: {
    mindmap: boolean;
    light: boolean;
    sound: boolean;
    heat: boolean;
    arena: boolean;
  };
}

export interface AppProgress {
  studentName: string;
  studentClass: string;
  warmupReflection: string;
  soundEnabled: boolean;
  musicEnabled: boolean;

  mindmap: {
    viewedNodeIds: string[];
    dragQuizDone: boolean;
    score: number;
  };

  light: {
    sortingDone: boolean;
    sortingScore: number;
    shadowStageDone: boolean;
    shadowStageScore: number;
    houseCompassDone: boolean;
    houseCompassScore: number;
    unlocked: boolean;
  };

  sound: {
    noiseCityDone: boolean;
    noiseCityScore: number;
    bandQuestionsDone: boolean;
    bandScore: number;
    unlocked: boolean;
  };

  heat: {
    sortingDone: boolean;
    sortingScore: number;
    iceRaceDone: boolean;
    iceRaceScore: number;
    unlocked: boolean;
  };

  arena: {
    completed: boolean;
    score: number;
    firstTryCorrectIds: number[];
    answeredCorrectIds: number[];
    missedIds: number[];
  };

  teacherSettings: TeacherSettings;
  history: StudentRecord[];
}
