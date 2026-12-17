import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

function readValue(rawValue: string) {
  const value = rawValue.trim();
  const quote = value.at(0);

  if ((quote === '"' || quote === "'") && value.endsWith(quote)) {
    return value.slice(1, -1);
  }

  return value;
}

/**
 * Prisma does not load a root `.env` when it uses a TypeScript config file.
 * Keep this tiny loader dependency-free so both the config and seed command
 * receive the same local credentials without ever committing them.
 */
export function loadProjectEnvironment() {
  for (const filename of [".env.local", ".env"]) {
    const path = resolve(process.cwd(), filename);
    if (!existsSync(path)) continue;

    for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
      const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
      if (!match) continue;

      const [, key, rawValue] = match;
      if (process.env[key] === undefined) process.env[key] = readValue(rawValue);
    }
  }
}
