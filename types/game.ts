export interface Shot {
  id: string;
  x: number; // Position on court (0-100%)
  y: number; // Position on court (0-100%)
  type: '2pt' | '3pt' | 'ft';
  made: boolean;
}

export interface GameStats {
  id: string;
  date: string;
  twoPointsMade: number;
  twoPointsAttempted: number;
  threePointsMade: number;
  threePointsAttempted: number;
  freeThrowsMade: number;
  freeThrowsAttempted: number;
  rebounds: number;
  assists: number;
  steals: number;
  blocks: number;
  turnovers: number;
  minutesPlayed?: number;
  shots: Shot[];
}

export interface GameSummary {
  totalPoints: number;
  fieldGoalPercentage: number;
  threePointPercentage: number;
  freeThrowPercentage: number;
}