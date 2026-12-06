import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";

export const generateTokens = (userId: number) => {
  const accessToken = jwt.sign(
    { sub: String(userId), type: "access" },
    process.env.JWT_SECRET!,
    { expiresIn: "15m", jwtid: randomUUID() },
  );

  const refreshToken = jwt.sign(
    { sub: String(userId), type: "refresh" },
    process.env.JWT_SECRET!,
    { expiresIn: "7d", jwtid: randomUUID() },
  );

  return { accessToken, refreshToken };
};
