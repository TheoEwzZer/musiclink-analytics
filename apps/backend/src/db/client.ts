import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { Kysely, SqliteDialect } from "kysely";
import type { Database as DatabaseSchema } from "./schema";

export type DbInstance = Kysely<DatabaseSchema>;

export interface CreateDbOptions {
  filePath: string;
}

export function createDatabase({ filePath }: CreateDbOptions): {
  db: DbInstance;
  raw: Database.Database;
} {
  const isMemory =
    filePath === ":memory:" || filePath.startsWith("file::memory:");
  if (!isMemory) {
    const parent = path.dirname(filePath);
    if (!fs.existsSync(parent)) {
      fs.mkdirSync(parent, { recursive: true });
    }
  }

  const raw = new Database(isMemory ? ":memory:" : filePath);
  raw.pragma("journal_mode = WAL");
  raw.pragma("foreign_keys = ON");

  const db = new Kysely<DatabaseSchema>({
    dialect: new SqliteDialect({ database: raw }),
  });

  return { db, raw };
}
