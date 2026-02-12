export type GamePoints = {
  'Game 1': number;
  'Game 2': number;
  'Game 3': number;
};

export type Team = {
  id: number;
  name: string;
  captain: string;
  viceCaptain: string;
  logoUrl: string;
  gamePoints: GamePoints;
  overallPoints: number;
};

export type Event = {
  id: number;
  name: string;
  description: string;
  date: string;
  time: string;
  type: string;
};
