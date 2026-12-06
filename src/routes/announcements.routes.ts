import { Router } from "express";
import * as announcementsController from "../controllers/announcements.controller.ts";
import authenticate from "../middleware/authenticate.ts";
import { uploadImage } from "../middleware/upload.ts";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "../middleware/validate.ts";
import {
  AnnouncementParamsSchema,
  CreateAnnouncementSchema,
  GetAnnouncementsQuerySchema,
  UpdateAnnouncementSchema,
} from "../validators/announcements.validator.ts";

const router = Router();

router.get(
  "/",
  validateQuery(GetAnnouncementsQuerySchema),
  announcementsController.getAllAnnouncements,
);
router.get(
  "/:id",
  validateParams(AnnouncementParamsSchema),
  announcementsController.getAnnouncementById,
);
router.post(
  "/",
  authenticate,
  uploadImage,
  validateBody(CreateAnnouncementSchema),
  announcementsController.createAnnouncement,
);
router.patch(
  "/:id",
  authenticate,
  validateParams(AnnouncementParamsSchema),
  uploadImage,
  validateBody(UpdateAnnouncementSchema),
  announcementsController.updateAnnouncement,
);
router.delete(
  "/:id",
  authenticate,
  validateParams(AnnouncementParamsSchema),
  announcementsController.deleteAnnouncement,
);

export default router;
