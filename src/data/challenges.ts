import type { Challenge, Region } from '../types/ctf';

export const REGIONS: { name: Region; subtitle: string }[] = [
  { name: 'The Shire', subtitle: 'Warmup / OSINT' },
  { name: 'Rivendell', subtitle: 'Crypto' },
  { name: 'Moria', subtitle: 'Reverse / Mazes' },
  { name: 'Isengard', subtitle: 'Web' },
  { name: 'Fangorn', subtitle: 'Steganography' },
  { name: 'Mordor', subtitle: 'Endgame' },
];

export const CHALLENGES: Challenge[] = [
  // ── THE SHIRE (Warmup / OSINT) ───────────────────────────────────────
  {
    id: 'shire-green-dragon',
    title: 'Green Dragon Dispatch',
    region: 'The Shire',
    category: 'Warmup / OSINT',
    difficulty: 'Hobbit',
    points: 100,
    baseSolves: 42,
    brief:
      'A Routine Bounder relay from Bywater arrived seven minutes early on an unused telegraph band. Most of the ledger looks like ale tallies, save for a single base64-encoded postscript stamped beneath the taproom seal.',
    artifact: {
      filename: 'bywater_relay_0922.log',
      label: 'Intercepted Relay · 214 bytes',
      content: `RELAY: WESTFARTHING-04  |  T.A. 3018-09-22 21:04
FROM:  B.BAGGINS <bag-end.hobbiton>
TO:    G.STORMCROW <wandering.relay>
SUBJ:  CELLAR INVENTORY

barrels_old_toby=14
barrels_southfarthing=9
seal_note=TUVMTE9Oe2JhZ19lbmRfbGFudGVybn0=`,
    },
    hints: [
      {
        id: 'h-shire-1',
        cost: 15,
        text: 'Inspect the value assigned to seal_note. The trailing "=" padding marks standard Base64.',
      },
      {
        id: 'h-shire-2',
        cost: 25,
        text: 'Decoding TUVMTE9Oe2JhZ19lbmRfbGFudGVybn0= directly yields the seal in MELLON{...} format.',
      },
    ],
    flag: 'MELLON{bag_end_lantern}',
  },
  {
    id: 'shire-brandywine-crossing',
    title: 'Brandywine Ferry Manifest',
    region: 'The Shire',
    category: 'Warmup / OSINT',
    difficulty: 'Hobbit',
    points: 150,
    baseSolves: 31,
    brief:
      'Four riders crossed Bucklebury Ferry after midnight without signing the tollbook. A customs clerk logged their beacon coordinates and left a hex-encoded mooring tag in the margin. Recover the harbor phrase.',
    artifact: {
      filename: 'bucklebury_dock.csv',
      label: 'Customs Manifest · EXCERPT',
      content: `timestamp,vessel,origin,mooring_hex
3018-09-25T23:41Z,barge_02,stock,666f675f6f6e5f7468655f626172726f77
3018-09-25T23:54Z,ferry_01,eastbank,73696c656e745f6f617273
3018-09-26T00:08Z,unlisted,bucklebury,4d454c4c4f4e7b6275636b6c65627572795f666f677d`,
    },
    hints: [
      {
        id: 'h-shire-b1',
        cost: 20,
        text: 'Only the third row belongs to an unlisted crossing. Convert its mooring_hex column from hexadecimal to ASCII.',
      },
    ],
    flag: 'MELLON{bucklebury_fog}',
  },

  // ── RIVENDELL (Crypto) ───────────────────────────────────────────────
  {
    id: 'rivendell-moon-letters',
    title: 'Cirth Moon-Letters',
    region: 'Rivendell',
    category: 'Crypto',
    difficulty: 'Ranger',
    points: 200,
    baseSolves: 23,
    brief:
      'Captured under a slender crescent moon from the Last Homely House archive. The archivists shifted every Latin rune forward by thirteen places—the old Durin rotation—before sealing the stanza.',
    artifact: {
      filename: 'iml_archive_rot.txt',
      label: 'Ciphertext Fragment · IMLADRIS',
      content: `ARCHIVE_NODE: IMLADRIS-WEST
CIPHER:       MONO-SHIFT (SOLSTICE HALF-TURN)
PAYLOAD:      ZRYYBA{fgne_bs_rnevaqvy}`,
    },
    hints: [
      {
        id: 'h-riv-1',
        cost: 25,
        text: 'A "half-turn" over 26 letters is ROT13. Notice how ZRYYBA maps directly to MELLON.',
      },
      {
        id: 'h-riv-2',
        cost: 40,
        text: 'Apply ROT13 to fgne_bs_rnevaqvy to recover the star named in the Hall of Fire.',
      },
    ],
    flag: 'MELLON{star_of_earendil}',
  },
  {
    id: 'rivendell-narsil-shards',
    title: 'Shards of Narsil',
    region: 'Rivendell',
    category: 'Crypto',
    difficulty: 'Wizard',
    points: 300,
    baseSolves: 11,
    brief:
      'Elrond’s smiths split a symmetric key across three forged fragments using a single-byte XOR mask derived from the year the Ring was cut from Sauron’s hand (0x42). Reassemble the reforged blade.',
    artifact: {
      filename: 'narsil_xor.hex',
      label: 'XOR Keystream · 3 Shards',
      content: `KEY_BYTE: 0x42
SHARD_01: 0f 07 0e 0e 0d 0c 39
SHARD_02: 23 2c 26 37 30 2b 2e 1d
SHARD_03: 30 27 24 2d 30 25 27 26 3f`,
    },
    hints: [
      {
        id: 'h-riv-n1',
        cost: 35,
        text: 'Concatenate SHARD_01, SHARD_02, and SHARD_03, then XOR every byte with 0x42.',
      },
      {
        id: 'h-riv-n2',
        cost: 50,
        text: '0x0f ^ 0x42 = 0x4d ("M"). The full plaintext names the reforged sword.',
      },
    ],
    flag: 'MELLON{anduril_reforged}',
  },

  // ── MORIA (Reverse / Mazes) ──────────────────────────────────────────
  {
    id: 'moria-doors-of-durin',
    title: 'Doors of Durin',
    region: 'Moria',
    category: 'Reverse / Mazes',
    difficulty: 'Ranger',
    points: 250,
    baseSolves: 18,
    brief:
      'An automated gate controller recovered from the Hollin cliffside checks an input buffer against an obfuscated checksum routine. Reverse the gate logic to extract the exact pass-seal.',
    artifact: {
      filename: 'durin_gate.c',
      label: 'Decompiled Gate Routine · C',
      content: `int verify_gate(const char *s) {
  // Expected format: MELLON{<13 chars>}
  const char rev[] = "nrd_fo_sraep_htim"; // decoy
  const int codes[] = {
    109, 105, 116, 104, 114, 105, 108, 95, 118, 101, 105, 110
  };
  for (int i = 0; i < 12; i++) {
    if (s[7 + i] != (char)codes[i]) return 0;
  }
  return s[19] == '}';
}`,
    },
    hints: [
      {
        id: 'h-moria-1',
        cost: 30,
        text: 'Ignore the decoy string. Convert the integer array codes[] from decimal ASCII values.',
      },
    ],
    flag: 'MELLON{mithril_vein}',
  },
  {
    id: 'moria-khazad-map',
    title: 'Khazad-dûm Memory Map',
    region: 'Moria',
    category: 'Reverse / Mazes',
    difficulty: 'Wizard',
    points: 350,
    baseSolves: 8,
    brief:
      'Deep beneath the Twenty-first Hall, an ancient surveyor daemon still broadcasts page-table offsets. Follow the pointer chain from the Chamber of Mazarbul to the bridge before the drums grow louder.',
    artifact: {
      filename: 'mazarbul_dump.asm',
      label: 'Memory Segment · x86_64',
      content: `0x00401000: mov rax, [0x00403010]  ; -> "bridge"
0x00401008: lea rbx, [0x00403020]  ; -> "of"
0x00401010: mov rcx, [0x00403030]  ; -> "khazad"
0x00401018: cmp dword ptr [rbp-4], 0xDEAD ; Balrog guard
0x00401020: jne 0x00401040
; SEAL_JOIN = rax + "_" + rbx + "_" + rcx`,
    },
    hints: [
      {
        id: 'h-moria-k1',
        cost: 40,
        text: 'Follow the comment at 0x00401020: join the three referenced strings with underscores and wrap in MELLON{...}.',
      },
    ],
    flag: 'MELLON{bridge_of_khazad}',
  },

  // ── ISENGARD (Web) ───────────────────────────────────────────────────
  {
    id: 'isengard-orthanc-headers',
    title: 'Orthanc Proxy Headers',
    region: 'Isengard',
    category: 'Web',
    difficulty: 'Ranger',
    points: 200,
    baseSolves: 21,
    brief:
      'Saruman’s outer tower runs an undocumented reverse proxy that strips client headers for ordinary visitors—unless the request claims to originate from the White Hand’s internal subnet.',
    artifact: {
      filename: 'orthanc_edge.http',
      label: 'Captured HTTP Response',
      content: `HTTP/2 403 Forbidden
server: orthanc-edge/3.018
x-ring-tier: iron-gate
x-forwarded-trust: 10.19.0.1/32
x-debug-token: d2hpdGVfaGFuZF9wcm94eQ==
content-type: text/plain

Access denied outside the Ring of Isengard.`,
    },
    hints: [
      {
        id: 'h-isen-1',
        cost: 25,
        text: 'Look closely at the leaked x-debug-token header. It is Base64 encoded.',
      },
    ],
    flag: 'MELLON{white_hand_proxy}',
  },
  {
    id: 'isengard-palantir-handshake',
    title: 'Palantír Handshake',
    region: 'Isengard',
    category: 'Web',
    difficulty: 'Wizard',
    points: 350,
    baseSolves: 9,
    brief:
      'Two seeing-stones negotiated a malformed JWT session over a midnight channel. The token uses `"alg": "none"` and leaks an internal realm claim inside its payload segment. Forging or inspecting it opens the Mordor relay.',
    artifact: {
      filename: 'palantir_jwt.txt',
      label: 'Intercepted Bearer Token',
      content: `eyJhbGciOiJub25lIiwidHlwIjoiU1RPTkUifQ.eyJzdWIiOiJzYXJ1bWFuIiwic2VhbCI6InNlZWluZ19zdG9uZV9saW5rIiwiZXhwIjozMDE5fQ.`,
    },
    hints: [
      {
        id: 'h-isen-p1',
        cost: 35,
        text: 'Split the JWT on "." and Base64URL-decode the second segment to inspect the JSON claims.',
      },
      {
        id: 'h-isen-p2',
        cost: 50,
        text: 'The "seal" claim contains the inner flag string: wrap it with MELLON{...}.',
      },
    ],
    flag: 'MELLON{seeing_stone_link}',
  },

  // ── FANGORN (Steganography) ──────────────────────────────────────────
  {
    id: 'fangorn-entmoot-cadence',
    title: 'Entmoot Cadence',
    region: 'Fangorn',
    category: 'Steganography',
    difficulty: 'Ranger',
    points: 250,
    baseSolves: 14,
    brief:
      'A transcript from Derndingle appears to be nothing more than slow, deliberate forestry notes. Yet the Ents never waste breath: the first letter of each stanza spells a hidden root-word.',
    artifact: {
      filename: 'derndingle_minutes.txt',
      label: 'Acoustic Transcript · FANGORN',
      content: `01. Deep beneath the mossy bark the old roots stir.
02. Every leaf remembers rain from ages past.
03. Rivers carve the stone with patient, silent weight.
04. Night falls slowly over Wellinghall’s clear spring.
05. Dusk settles softly on the sleeping boughs.
06. Iron axes cannot silence ancient memory.
07. Never be hasty when the forest keeps the score.
08. Great oaks endure long after towers crumble.
09. Long marches begin with a single waking root.
10. Earth holds the covenant of all growing things.`,
    },
    hints: [
      {
        id: 'h-fang-1',
        cost: 25,
        text: 'Read the initial capital letter of each numbered line from 01 to 10.',
      },
    ],
    flag: 'MELLON{derndingle}',
  },
  {
    id: 'fangorn-bark-lsb',
    title: 'Whisper in the Canopy',
    region: 'Fangorn',
    category: 'Steganography',
    difficulty: 'Wizard',
    points: 300,
    baseSolves: 6,
    firstLightAvailable: true,
    brief:
      'An aerial canopy scan of Fangorn Forest carries anomalous zero-width markers hidden inside its metadata tags. Strip the invisible payload from the canopy telemetry block.',
    artifact: {
      filename: 'canopy_scan_meta.json',
      label: 'EXIF / Telemetry Dump',
      content: `{
  "sector": "fangorn-east-09",
  "sensor": "huorn-lidar-v2",
  "lsb_ascii": [104, 117, 111, 114, 110, 95, 115, 104, 97, 100, 111, 119],
  "checksum": "e4c19a0f"
}`,
    },
    hints: [
      {
        id: 'h-fang-2',
        cost: 35,
        text: 'Convert each integer in lsb_ascii to its corresponding ASCII character and wrap in MELLON{...}.',
      },
    ],
    flag: 'MELLON{huorn_shadow}',
  },

  // ── MORDOR (Endgame — Locked Prerequisites) ──────────────────────────
  {
    id: 'mordor-black-gate',
    title: 'Black Gate Telemetry',
    region: 'Mordor',
    category: 'Endgame',
    difficulty: 'Maia',
    points: 450,
    baseSolves: 4,
    prerequisiteId: 'isengard-palantir-handshake',
    brief:
      'Now that the Palantír handshake is compromised, Morannon’s perimeter telemetry streams directly into our console. Corrupted frames pulse with an ember cadence—extract the watchtower override key before the Eye turns.',
    artifact: {
      filename: 'morannon_uplink.bin.txt',
      label: 'Corrupted Frame Stream · BARAD-DÛR',
      content: `!! SIGNAL INTEGRITY: 41% — EYE TRACKING ACTIVE !!
FRAME[0x01]: 0x6d 0x6f 0x72 0x61 0x6e 0x6e 0x6f 0x6e
FRAME[0x02]: 0x5f 0x61 0x73 0x68 0x5f 0x6b 0x65 0x79
FRAME[0x03]: <CORRUPTED_NOISE::0xFF00FF>
NOTE: ASCII(FRAME[0x01] + FRAME[0x02])`,
    },
    hints: [
      {
        id: 'h-mordor-1',
        cost: 50,
        text: 'Decode the hex bytes in FRAME[0x01] and FRAME[0x02] to ASCII, ignoring FRAME[0x03].',
      },
    ],
    flag: 'MELLON{morannon_ash_key}',
  },
  {
    id: 'mordor-mount-doom',
    title: 'Orodruin Kernel',
    region: 'Mordor',
    category: 'Endgame',
    difficulty: 'Maia',
    points: 500,
    baseSolves: 2,
    prerequisiteId: 'moria-khazad-map',
    firstLightAvailable: true,
    brief:
      'The final ring-zero beacon inside Sammath Naur refuses all remote termination signals. Only the inscription forged in the Cracks of Doom can unbind the master process and extinguish the Eye.',
    artifact: {
      filename: 'orodruin_ring0.trace',
      label: 'Ring-0 Kernel Panic · SAMMATH NAUR',
      content: `[KERNEL] RING_0_BINDING=ACTIVE
[KERNEL] FORGE_TEMP=1480C
[TRACE ] unbind_token = reverse("erif_eht_otni")
[WARN  ] Unbinding will sever all seven seeing-stones.`,
    },
    hints: [
      {
        id: 'h-mordor-2',
        cost: 60,
        text: 'Reverse the string "erif_eht_otni" and wrap it in MELLON{...}.',
      },
    ],
    flag: 'MELLON{into_the_fire}',
  },

  // ── HIDDEN BONUS CHALLENGE (Unlocked via Easter Egg #2) ──────────────
  {
    id: 'moria-west-gate',
    title: 'The West Gate',
    region: 'Moria',
    category: 'Reverse / Mazes · Secret',
    difficulty: 'Wizard',
    points: 300,
    baseSolves: 3,
    hidden: true,
    firstLightAvailable: true,
    brief:
      'You spoke the Elvish word for friend, and pale ithildin lines surfaced across the obsidian glass. Beneath the star of Fëanor lies an unlisted chamber left behind by Narvi himself—claim the hidden seal.',
    artifact: {
      filename: 'ithildin_inscription.txt',
      label: 'Hidden Chamber · WEST GATE',
      content: `ENNYN DURIN ARAN MORIA: PEDO MELLON A MINNO.
IM NARVI HAIN ECHANT: CELEBRIMBOR O EREGION TEITHANT I THIW HIN.

SEAL_ECHO: TUVMTE9Oe3NwZWFrX2ZyaWVuZF9hbmRfZW50ZXJ9`,
    },
    hints: [
      {
        id: 'h-west-1',
        cost: 20,
        text: 'Decode SEAL_ECHO from Base64 to claim the secret West Gate seal.',
      },
    ],
    flag: 'MELLON{speak_friend_and_enter}',
  },
];
