import type { FastifyInstance } from "fastify";
import { createDatabase, type DbInstance } from "../db/client";
import { runMigrations } from "../db/migrator";
import { buildServer } from "../server";
import type { AppEnv } from "../config/env";

const testEnv: AppEnv = {
  port: 0,
  host: "127.0.0.1",
  databasePath: ":memory:",
  nodeEnv: "test",
  corsOrigin: true,
  spotify: { mode: "mock" },
  soundcharts: { mode: "mock" },
};

export interface TestContext {
  app: FastifyInstance;
  db: DbInstance;
  close: () => Promise<void>;
}

export async function buildTestContext(): Promise<TestContext> {
  const { db } = createDatabase({ filePath: ":memory:" });
  await runMigrations(db);
  const app = await buildServer({ db, env: testEnv });
  return {
    app,
    db,
    async close() {
      await app.close();
      await db.destroy();
    },
  };
}
