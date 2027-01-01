import type { Challenge, Region } from '../types/ctf';

export const REGIONS: { name: Region; subtitle: string }[] = [
  { name: 'Warmup', subtitle: 'OSINT / Basics' },
  { name: 'Crypto', subtitle: 'Cryptography' },
  { name: 'Reverse', subtitle: 'Reverse Engineering' },
  { name: 'Web', subtitle: 'Web Security' },
  { name: 'Steganography', subtitle: 'Hidden Data' },
  { name: 'Forensics', subtitle: 'Analysis' },
];

export const CHALLENGES: Challenge[] = [];
