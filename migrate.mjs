import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

const dbUrl = process.env.DATABASE_URL ?? "file:./prisma/dev.db";
const dbPath = dbUrl.replace(/^file:/, "");

mkdirSync(dirname(dbPath), { recursive: true });

const db = new Database(dbPath);
db.pragma("foreign_keys = ON");
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS "TattooArt" (
    "id"        TEXT NOT NULL PRIMARY KEY,
    "filename"  TEXT NOT NULL,
    "url"       TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS "Share" (
    "id"        TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS "Placement" (
    "id"       TEXT NOT NULL PRIMARY KEY,
    "shareId"  TEXT NOT NULL,
    "artId"    TEXT NOT NULL,
    "posX"     REAL NOT NULL,
    "posY"     REAL NOT NULL,
    "posZ"     REAL NOT NULL,
    "normX"    REAL NOT NULL,
    "normY"    REAL NOT NULL,
    "normZ"    REAL NOT NULL,
    "rotation" REAL NOT NULL,
    "width"    REAL NOT NULL,
    "height"   REAL NOT NULL,
    CONSTRAINT "Placement_shareId_fkey" FOREIGN KEY ("shareId") REFERENCES "Share" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Placement_artId_fkey" FOREIGN KEY ("artId") REFERENCES "TattooArt" ("id") ON DELETE CASCADE ON UPDATE CASCADE
  );
`);

db.close();
console.log("Database ready:", dbPath);
