import { describe, it, expect, beforeAll, vi } from "vitest";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { generateTokens } from "../src/utils/tokens.ts";

beforeAll(() => {
  vi.stubEnv("JWT_SECRET", "test-secret");
});

describe("generateTokens", () => {
  it("returns signed access token with user id in sub", () => {
    const { accessToken } = generateTokens(1);

    const payload = jwt.verify(accessToken, "test-secret") as jwt.JwtPayload;

    expect(payload.sub).toBe("1");
    expect(payload.type).toBe("access");
  });

  it("returns refresh token that passes jwt.verify", () => {
    const { refreshToken } = generateTokens(5);

    const payload = jwt.verify(refreshToken, "test-secret") as jwt.JwtPayload;

    expect(payload.sub).toBe("5");
    expect(payload.type).toBe("refresh");
  });
});

describe("password hashing", () => {
  it("hash is not equal to the password", async () => {
    const hash = await bcrypt.hash("secret123", 10);

    expect(hash).not.toBe("secret123");
  });

  it("bcrypt.compare checks the password", async () => {
    const hash = await bcrypt.hash("secret123", 10);

    expect(await bcrypt.compare("secret123", hash)).toBe(true);
    expect(await bcrypt.compare("wrong-password", hash)).toBe(false);
  });
});
