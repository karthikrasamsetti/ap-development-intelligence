import fs from 'fs';
import path from 'path';

function stripMatchingQuotes(raw: string): string {
  const s = raw.trim();
  if (
    s.length >= 2 &&
    ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'")))
  ) {
    return s.slice(1, -1);
  }
  return s;
}

export function readRootDotEnv(): Record<string, string> {
  const candidates = [
    path.resolve(process.cwd(), '../.env'),
    path.resolve(process.cwd(), '.env'),
  ];
  const parsed: Record<string, string> = {};
  for (const filePath of candidates) {
    try {
      if (!fs.existsSync(filePath)) continue;
      const content = fs.readFileSync(filePath, 'utf8');
      for (const line of content.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eq = trimmed.indexOf('=');
        if (eq <= 0) continue;
        const key = trimmed.slice(0, eq).trim();
        const val = stripMatchingQuotes(trimmed.slice(eq + 1));
        if (key && !(key in parsed)) {
          parsed[key] = val;
        }
      }
    } catch {
      // ignore read-only or inaccessible paths on serverless runtimes
    }
  }
  return parsed;
}

export function getServerEnv(name: string): string | undefined {
  const direct = process.env[name]?.trim();
  if (direct) return direct;
  const fromDisk = readRootDotEnv()[name]?.trim();
  return fromDisk || undefined;
}
