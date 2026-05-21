import { z } from "zod";
import { EVENT_TYPES, PLATFORMS } from "./domain";

export const platformSchema = z.enum(PLATFORMS);
export const eventTypeSchema = z.enum(EVENT_TYPES);

export const createMusicLinkBodySchema = z.object({
  spotifyTrackId: z.string().min(1, "spotifyTrackId requis"),
});
export type CreateMusicLinkBody = z.infer<typeof createMusicLinkBodySchema>;

export const recordEventBodySchema = z
  .object({
    eventType: eventTypeSchema,
    platform: platformSchema.nullish(),
    metadata: z.record(z.unknown()).nullish(),
  })
  .superRefine((data, ctx) => {
    if (data.eventType === "platform_click" && !data.platform) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["platform"],
        message: "platform requis pour un platform_click",
      });
    }
  });
export type RecordEventBody = z.infer<typeof recordEventBodySchema>;

export const spotifySearchQuerySchema = z.object({
  query: z.string().min(1),
  limit: z.coerce.number().int().min(1).max(20).optional(),
});
export type SpotifySearchQuery = z.infer<typeof spotifySearchQuerySchema>;
