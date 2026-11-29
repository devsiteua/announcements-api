import { z } from "zod";

export const AnnouncementParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const CreateAnnouncementSchema = z.object({
  title: z.string().min(5).max(50),
  description: z.string().min(10),
  price: z.number().positive(),
  category: z.enum(["sale", "service", "job", "other"]),
});

export const UpdateAnnouncementSchema = CreateAnnouncementSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { error: "At least one field must be provided" },
);

export const GetAnnouncementsQuerySchema = z.object({
  search: z.string().optional(),
  sort: z.enum(["newest", "oldest"]).optional(),
  page: z.coerce.number().int().positive().optional(),
});

export type AnnouncementParams = z.infer<typeof AnnouncementParamsSchema>;
export type CreateAnnouncementBody = z.infer<typeof CreateAnnouncementSchema>;
export type UpdateAnnouncementBody = z.infer<typeof UpdateAnnouncementSchema>;
export type GetAnnouncementsQuery = z.infer<typeof GetAnnouncementsQuerySchema>;
