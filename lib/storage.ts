import path from "node:path";

export const UPLOADS_DIR =
  process.env.UPLOADS_DIR ??
  path.join(/* turbopackIgnore: true */ process.cwd(), "data", "uploads");

export function uploadPathFor(filename: string) {
  return path.join(UPLOADS_DIR, filename);
}
