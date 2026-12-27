import type { Fellowship } from '../types/ctf';

export const CHART_TIME_LABELS = [
  '00:00',
  '02:00',
  '04:00',
  '06:00',
  '08:00',
  '10:00',
  '12:00',
];

export const SEEDED_FELLOWSHIPS: Fellowship[] = [
  {
    id: 'grey-company',
    name: 'Grey_Company',
    solved: 10,
    firstLights: 4,
    lastSolve: '02:14',
    points: 2650,
    history: [0, 350, 750, 1200, 1750, 2250, 2650],
  },
  {
    id: 'ithilien-watch',
    name: 'Ithilien_Watch',
    solved: 9,
    firstLights: 2,
    lastSolve: '02:08',
    points: 2300,
    history: [0, 250, 600, 1100, 1450, 1950, 2300],
  },
  {
    id: 'white-council',
    name: 'White_Council',
    solved: 8,
    firstLights: 2,
    lastSolve: '01:52',
    points: 1950,
    history: [0, 300, 650, 950, 1300, 1650, 1950],
  },
  {
    id: 'dunedain-north',
    name: 'Dunedain_North',
    solved: 6,
    firstLights: 1,
    lastSolve: '01:31',
    points: 1350,
    history: [0, 100, 400, 650, 900, 1150, 1350],
  },
  {
    id: 'riders-of-mark',
    name: 'Riders_of_Mark',
    solved: 5,
    firstLights: 0,
    lastSolve: '01:18',
    points: 950,
    history: [0, 100, 250, 450, 650, 800, 950],
  },
  {
    id: 'beornings-sigint',
    name: 'Beornings_SIGINT',
    solved: 3,
    firstLights: 0,
    lastSolve: '00:49',
    points: 450,
    history: [0, 100, 250, 250, 350, 450, 450],
  },
];
