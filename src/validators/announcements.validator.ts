import { z } from "zod";
import { registry } from "../openapi.ts";

export const AnnouncementParamsSchema = registry.register(
  "AnnouncementParams",
  z.object({
    id: z.coerce.number().int().positive().max(2147483647),
  }),
);

export const CreateAnnouncementSchema = registry.register(
  "CreateAnnouncement",
  z.object({
    title: z.string().min(5).max(50),
    description: z.string().min(10),
    price: z.coerce.number().positive(),
    category: z.enum(["sale", "service", "job", "other"]),
  }),
);

export const UpdateAnnouncementSchema = registry.register(
  "UpdateAnnouncement",
  CreateAnnouncementSchema.partial(),
);

const CreateAnnouncementFormSchema = z.object({
  ...CreateAnnouncementSchema.shape,
  image: z.string().optional().openapi({
    type: "string",
    format: "binary",
    description: "Announcement photo (image file, up to 5 MB)",
  }),
});

const UpdateAnnouncementFormSchema = CreateAnnouncementFormSchema.partial();

export const GetAnnouncementsQuerySchema = registry.register(
  "GetAnnouncementsQuery",
  z.object({
    search: z.string().optional(),
    sort: z.enum(["newest", "oldest"]).optional(),
    page: z.coerce.number().int().positive().optional(),
  }),
);

export type AnnouncementParams = z.infer<typeof AnnouncementParamsSchema>;
export type CreateAnnouncementBody = z.infer<typeof CreateAnnouncementSchema>;
export type UpdateAnnouncementBody = z.infer<typeof UpdateAnnouncementSchema>;
export type GetAnnouncementsQuery = z.infer<typeof GetAnnouncementsQuerySchema>;

registry.registerPath({
  method: "get",
  path: "/announcements",
  tags: ["Announcements"],
  summary: "Get announcements with pagination, search and sorting",
  request: {
    query: GetAnnouncementsQuerySchema,
  },
  responses: {
    200: { description: "List of announcements" },
    400: { description: "Invalid query parameters" },
  },
});

registry.registerPath({
  method: "get",
  path: "/announcements/{id}",
  tags: ["Announcements"],
  summary: "Get announcement by ID",
  request: {
    params: AnnouncementParamsSchema,
  },
  responses: {
    200: { description: "Announcement found" },
    400: { description: "Invalid parameters" },
    404: { description: "Announcement not found" },
  },
});

registry.registerPath({
  method: "post",
  path: "/announcements",
  tags: ["Announcements"],
  summary: "Create new announcement",
  description:
    "Accepts multipart/form-data. The image field is optional; the uploaded photo is stored in Cloudinary and its URL is returned in imageUrl (null if no photo).",
  security: [{ bearerAuth: [] }],
  request: {
    body: {
      content: {
        "multipart/form-data": { schema: CreateAnnouncementFormSchema },
      },
    },
  },
  responses: {
    201: { description: "Announcement created successfully (with imageUrl)" },
    401: { description: "Authentication required" },
    400: { description: "Validation error" },
  },
});

registry.registerPath({
  method: "patch",
  path: "/announcements/{id}",
  tags: ["Announcements"],
  summary: "Update announcement",
  description:
    "Accepts multipart/form-data. At least one field or an image must be provided; a new photo replaces imageUrl.",
  security: [{ bearerAuth: [] }],
  request: {
    params: AnnouncementParamsSchema,
    body: {
      content: {
        "multipart/form-data": { schema: UpdateAnnouncementFormSchema },
      },
    },
  },
  responses: {
    200: { description: "Announcement updated successfully (with imageUrl)" },
    401: { description: "Authentication required" },
    403: { description: "Access denied" },
    404: { description: "Announcement not found" },
    400: { description: "Validation error" },
  },
});

registry.registerPath({
  method: "delete",
  path: "/announcements/{id}",
  tags: ["Announcements"],
  summary: "Delete announcement",
  security: [{ bearerAuth: [] }],
  request: {
    params: AnnouncementParamsSchema,
  },
  responses: {
    204: { description: "Announcement deleted successfully" },
    401: { description: "Authentication required" },
    403: { description: "Access denied" },
    404: { description: "Announcement not found" },
  },
});
