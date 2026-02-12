import type { Team, Event } from './types';
import placeholderData from './placeholder-images.json';

const getTeamLogoUrl = (seed: string) => {
    const p = placeholderData.placeholderImages.find(img => img.id === `team-logo-${seed}`);
    return p ? p.imageUrl : `https://picsum.photos/seed/team${seed}/50/50`;
}

export const initialTeams: Team[] = [
  {
    id: 1,
    name: 'Cybernetic Spartans',
    captain: 'Alice',
    viceCaptain: 'Bob',
    logoUrl: getTeamLogoUrl('1'),
    gamePoints: { 'Game 1': 10, 'Game 2': 15, 'Game 3': 5 },
    overallPoints: 30,
  },
  {
    id: 2,
    name: 'Quantum Phoenix',
    captain: 'Charlie',
    viceCaptain: 'Diana',
    logoUrl: getTeamLogoUrl('2'),
    gamePoints: { 'Game 1': 12, 'Game 2': 8, 'Game 3': 18 },
    overallPoints: 38,
  },
  {
    id: 3,
    name: 'Celestial Dragons',
    captain: 'Eve',
    viceCaptain: 'Frank',
    logoUrl: getTeamLogoUrl('3'),
    gamePoints: { 'Game 1': 8, 'Game 2': 20, 'Game 3': 10 },
    overallPoints: 38,
  },
  {
    id: 4,
    name: 'Abyssal Serpents',
    captain: 'Grace',
    viceCaptain: 'Heidi',
    logoUrl: getTeamLogoUrl('4'),
    gamePoints: { 'Game 1': 15, 'Game 2': 10, 'Game 3': 12 },
    overallPoints: 37,
  },
];

export const initialEvents: Event[] = [
  {
    id: 1,
    name: 'Inauguration Ceremony',
    description: 'Kick off xtasy2026 with a grand opening ceremony featuring guest speakers and performances.',
    date: '2026-10-20',
    time: '10:00',
    type: 'Cultural',
  },
  {
    id: 2,
    name: 'Code Sprint',
    description: 'A 24-hour hackathon where teams compete to build innovative software projects.',
    date: '2026-10-20',
    time: '12:00',
    type: 'Technical',
  },
  {
    id: 3,
    name: 'RoboWars',
    description: 'Witness epic battles as custom-built robots fight for supremacy in the arena.',
    date: '2026-10-21',
    time: '14:00',
    type: 'Technical',
  },
  {
    id: 4,
    name: 'Battle of the Bands',
    description: 'Musical groups from various colleges compete for the title of best band.',
    date: '2026-10-21',
    time: '18:00',
    type: 'Cultural',
  },
];
