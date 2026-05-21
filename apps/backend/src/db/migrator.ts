import type { Kysely } from "kysely";
import {
  Migrator,
  type Migration,
  type MigrationProvider,
} from "kysely/migration";
import { up as up001, down as down001 } from "./migrations/001_init";
import type { Database } from "./schema";

const migrations: Record<string, Migration> = {
  "001_init": { up: up001, down: down001 },
};

class InlineMigrationProvider implements MigrationProvider {
  async getMigrations(): Promise<Record<string, Migration>> {
    return migrations;
  }
}

export async function runMigrations(db: Kysely<Database>): Promise<void> {
  const migrator = new Migrator({
    db,
    provider: new InlineMigrationProvider(),
  });

  const { error, results } = await migrator.migrateToLatest();

  if (results) {
    for (const r of results) {
      if (r.status === "Error") {
        throw new Error(`Migration ${r.migrationName} a échoué`);
      }
    }
  }

  if (error) {
    throw error instanceof Error ? error : new Error(String(error));
  }
}
