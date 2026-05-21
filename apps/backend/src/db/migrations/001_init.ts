import { Kysely, sql } from "kysely";

export async function up(db: Kysely<unknown>): Promise<void> {
  await db.schema
    .createTable("music_links")
    .ifNotExists()
    .addColumn("id", "text", (col) => col.primaryKey())
    .addColumn("title", "text", (col) => col.notNull())
    .addColumn("artist", "text", (col) => col.notNull())
    .addColumn("coverUrl", "text", (col) => col.notNull())
    .addColumn("spotifyUrl", "text", (col) => col.notNull())
    .addColumn("appleMusicUrl", "text")
    .addColumn("deezerUrl", "text")
    .addColumn("youtubeUrl", "text")
    .addColumn("soundcloudUrl", "text")
    .addColumn("createdAt", "text", (col) =>
      col.notNull().defaultTo(sql`(strftime('%Y-%m-%dT%H:%M:%fZ','now'))`),
    )
    .addColumn("updatedAt", "text", (col) =>
      col.notNull().defaultTo(sql`(strftime('%Y-%m-%dT%H:%M:%fZ','now'))`),
    )
    .execute();

  await db.schema
    .createTable("music_link_events")
    .ifNotExists()
    .addColumn("id", "text", (col) => col.primaryKey())
    .addColumn("musicLinkId", "text", (col) =>
      col.notNull().references("music_links.id").onDelete("cascade"),
    )
    .addColumn("eventType", "text", (col) =>
      col.notNull().check(sql`eventType IN ('page_view','platform_click')`),
    )
    .addColumn("platform", "text")
    .addColumn("metadata", "text")
    .addColumn("createdAt", "text", (col) =>
      col.notNull().defaultTo(sql`(strftime('%Y-%m-%dT%H:%M:%fZ','now'))`),
    )
    .execute();

  await db.schema
    .createIndex("idx_events_music_link")
    .ifNotExists()
    .on("music_link_events")
    .column("musicLinkId")
    .execute();

  await db.schema
    .createIndex("idx_events_music_link_type")
    .ifNotExists()
    .on("music_link_events")
    .columns(["musicLinkId", "eventType"])
    .execute();

  await db.schema
    .createIndex("idx_events_created_at")
    .ifNotExists()
    .on("music_link_events")
    .column("createdAt")
    .execute();
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await db.schema.dropTable("music_link_events").ifExists().execute();
  await db.schema.dropTable("music_links").ifExists().execute();
}
