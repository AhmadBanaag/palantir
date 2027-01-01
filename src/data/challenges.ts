import type { Challenge, Region } from '../types/ctf';

export const REGIONS: { name: Region; subtitle: string }[] = [
  { name: 'The Shire', subtitle: 'Warmup / OSINT' },
  { name: 'Rivendell', subtitle: 'Crypto' },
  { name: 'Moria', subtitle: 'Reverse / Mazes' },
  { name: 'Isengard', subtitle: 'Web' },
  { name: 'Fangorn', subtitle: 'Steganography' },
  { name: 'Mordor', subtitle: 'Endgame' },
];

export const CHALLENGES: Challenge[] = [];
