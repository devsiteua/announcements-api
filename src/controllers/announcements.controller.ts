import fs from "node:fs/promises";
import createHttpError from "http-errors";
import type { Request, Response } from "express";
import prisma from "../../prisma/client.ts";
import cloudinary from "../cloudinary.ts";
import logger from "../logger.ts";
import type { Prisma } from "../../generated/prisma/client.ts";
import type {
  AnnouncementParams,
  CreateAnnouncementBody,
  GetAnnouncementsQuery,
  UpdateAnnouncementBody,
} from "../validators/announcements.validator.ts";

const PER_PAGE = 10;

const uploadToCloudinary = async (file: Express.Multer.File) => {
  try {
    const result = await cloudinary.uploader.upload(file.path, {
      folder: "announcements",
    });

    return result.secure_url;
  } finally {
    await fs.unlink(file.path).catch(() => {});
  }
};

const userSelect = {
  select: { id: true, username: true, email: true, name: true },
};

export const getAllAnnouncements = async (
  req: Request,
  res: Response<any, { query: GetAnnouncementsQuery }>,
) => {
  const { search, sort = "newest", page = 1 } = res.locals.query;

  const where: Prisma.AnnouncementWhereInput = {};

  if (search) {
    where.title = {
      contains: search,
      mode: "insensitive",
    };
  }

  const [announcements, total] = await Promise.all([
    prisma.announcement.findMany({
      where,
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      orderBy: { createdAt: sort === "oldest" ? "asc" : "desc" },
      omit: { userId: true },
      include: { user: userSelect },
    }),
    prisma.announcement.count({ where }),
  ]);

  res.status(200).json({
    data: announcements,
    pagination: {
      total,
      page,
      totalPages: Math.ceil(total / PER_PAGE),
      perPage: PER_PAGE,
    },
  });
};

export const getAnnouncementById = async (
  req: Request<AnnouncementParams>,
  res: Response,
) => {
  const { id } = req.params;

  const announcement = await prisma.announcement.findUnique({
    where: { id },
    omit: { userId: true },
    include: { user: userSelect },
  });

  if (!announcement) {
    throw createHttpError(404, "Announcement not found");
  }

  res.status(200).json(announcement);
};

export const createAnnouncement = async (
  req: Request<{}, {}, CreateAnnouncementBody>,
  res: Response,
) => {
  const { title, description, price, category } = req.body;
  const userId = Number(req.user!.sub);

  let imageUrl: string | null = null;

  if (req.file) {
    imageUrl = await uploadToCloudinary(req.file);
    logger.info({ userId }, "Photo uploaded");
  }

  const announcement = await prisma.announcement.create({
    data: {
      title,
      description,
      price,
      category,
      imageUrl,
      user: {
        connect: { id: userId },
      },
    },
    omit: { userId: true },
    include: { user: userSelect },
  });

  logger.info(
    { userId, announcementId: announcement.id },
    "Announcement created",
  );

  res.status(201).json(announcement);
};

export const updateAnnouncement = async (
  req: Request<AnnouncementParams, {}, UpdateAnnouncementBody>,
  res: Response,
) => {
  const { id } = req.params;

  const announcement = await prisma.announcement.findUnique({
    where: { id },
  });

  if (!announcement) {
    throw createHttpError(404, "Announcement not found");
  }

  if (announcement.userId !== Number(req.user!.sub)) {
    throw createHttpError(403, "Access denied");
  }

  const { title, description, price, category } = req.body;

  if (Object.keys(req.body).length === 0 && !req.file) {
    return res.status(400).json({
      error: "Validation failed",
      details: ["At least one field must be provided"],
    });
  }

  let imageUrl: string | undefined;

  if (req.file) {
    imageUrl = await uploadToCloudinary(req.file);
    logger.info(
      { userId: announcement.userId, announcementId: id },
      "Photo uploaded",
    );
  }

  const updated = await prisma.announcement.update({
    where: { id },
    data: { title, description, price, category, imageUrl },
    omit: { userId: true },
    include: { user: userSelect },
  });

  res.status(200).json(updated);
};

export const deleteAnnouncement = async (
  req: Request<AnnouncementParams>,
  res: Response,
) => {
  const { id } = req.params;

  const announcement = await prisma.announcement.findUnique({
    where: { id },
  });

  if (!announcement) {
    throw createHttpError(404, "Announcement not found");
  }

  if (announcement.userId !== Number(req.user!.sub)) {
    throw createHttpError(403, "Access denied");
  }

  await prisma.announcement.delete({
    where: { id },
  });

  res.status(204).end();
};
