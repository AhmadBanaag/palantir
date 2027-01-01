let consoleWelcomePrinted = false;

export function printConsoleArgClue(): void {
  if (consoleWelcomePrinted) return;
  consoleWelcomePrinted = true;

  console.log(
    '%c[Rivendell CTF] %cGood luck, have fun!',
    'color: #D4AF37; font-family: monospace; font-size: 12px; font-weight: bold;',
    'color: #EAE6DC; font-family: monospace; font-size: 12px;'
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
  return normalized === 'rivendell{bonus}';
}
