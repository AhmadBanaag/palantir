let consoleCluePrinted = false;

/**
 * Easter Egg #1: Styled gold ASCII ring & cryptic hint in DevTools console.
 */
export function printConsoleArgClue(): void {
  if (consoleCluePrinted) return;
  consoleCluePrinted = true;

  const ring = [
    '        . - ~ ~ ~ - .',
    '    , \'   . - ~ - .   \' ,',
    '  ,     ,           ,     ,',
    ' ,     ,   M E L L O N   ,     ,',
    '  ,     ,           ,     ,',
    '    ,     \' - ~ - \'     ,',
    '        \' - ~ ~ ~ - \'',
  ].join('\n');

  console.log(
    `%c${ring}\n%c[PALANTÍR-07] The glass is dark, yet it remembers an older password.\n%cHint: "Speak friend, and enter." — Try submitting MELLON{friend} in any seal input.`,
    'color: #D4AF37; font-family: monospace; font-size: 11px; line-height: 1.35;',
    'color: #EAE6DC; font-family: monospace; font-size: 12px; font-weight: bold;',
    'color: #85837B; font-family: monospace; font-size: 11px;'
  );
}

export function formatClockNow(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function isSecretFriendCommand(input: string): boolean {
  const normalized = input.trim().toLowerCase();
  return normalized === 'mellon' || normalized === 'mellon{friend}';
}
