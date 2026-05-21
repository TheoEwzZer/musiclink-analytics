import { env } from "./config/env";
import { createDatabase } from "./db/client";
import { runMigrations } from "./db/migrator";
import { buildServer } from "./server";

async function main(): Promise<void> {
  const { db } = createDatabase({ filePath: env.databasePath });
  await runMigrations(db);

  const app = await buildServer({ db, env });

  try {
    await app.listen({ port: env.port, host: env.host });
    app.log.info(
      `MusicLink backend prêt - Spotify(${env.spotify.mode}) Soundcharts(${env.soundcharts.mode})`,
    );
  } catch (err) {
    app.log.error({ err }, "Démarrage impossible");
    process.exit(1);
  }
}

try {
  await main();
} catch (err) {
  console.error("Erreur fatale au boot:", err);
  process.exit(1);
}
