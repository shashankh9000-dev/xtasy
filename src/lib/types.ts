export type GamePoints = {
  [key: string]: number;
};

export type Team = {
  id: string;
  name: string;
  captain: string;
  viceCaptain: string;
  logoUrl: string;
  gamePoints: GamePoints;
  overallPoints: number;
};

export type Event = {
  id: string;
  name: string;
  description: string;
  date: string;
  time: string;
  type: string;
};

export type AppConfiguration = {
    id: string;
    collegeLogoUrl: string;
    collegeName: string;
    festLogoUrl: string;
    eventName: string;
    backgroundImageUrl: string;
    aboutUsText: string;
    instagramHandle: string;
    contactUsText: string;
    gameNames: string[];
}
