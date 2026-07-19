import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";
import { db, schema } from "../../db/index.js";
import { eq, and } from "drizzle-orm";
import { AppError } from "../../lib/AppError.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../../lib/jwt.js";
import type { RegisterInput, LoginInput, VerifyOtpInput } from "./auth.schemas.js";

function generateOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export class AuthService {
  async register(input: RegisterInput) {
    const [existing] = await db.select().from(schema.users).where(eq(schema.users.email, input.email)).limit(1);
    if (existing) {
      throw new AppError({ statusCode: 409, code: "ALREADY_EXISTS", message: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(input.password, 10);
    const now = new Date().toISOString();
    const userId = uuid();

    await db.insert(schema.users).values({
      id: userId,
      name: input.name,
      email: input.email,
      passwordHash,
      role: input.role,
      status: "active",
      verified: false,
      createdAt: now,
      updatedAt: now,
    });

    if (input.role === "chef") {
      await db.insert(schema.chefs).values({
        id: userId,
        specialization: "",
        experienceYears: 0,
        startingPrice: 0,
        location: "",
        available: true,
        featured: false,
        verified: false,
        completedEvents: 0,
        createdAt: now,
        updatedAt: now,
      });
    }

    const otpCode = generateOtp();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
    await db.insert(schema.otpCodes).values({
      id: uuid(),
      email: input.email,
      code: otpCode,
      type: "email_verification",
      expiresAt,
      createdAt: now,
    });

    console.log(`[OTP] Verification code for ${input.email}: ${otpCode}`);

    return { message: "Account created. Please verify your email.", email: input.email, otpExpiresIn: 300 };
  }

  async verifyOtp(input: VerifyOtpInput) {
    const [otpRecord] = await db.select().from(schema.otpCodes).where(
      and(
        eq(schema.otpCodes.email, input.email),
        eq(schema.otpCodes.code, input.code),
        eq(schema.otpCodes.type, "email_verification"),
      ),
    ).limit(1);

    if (!otpRecord) {
      throw new AppError({ statusCode: 400, code: "INVALID_OTP", message: "Invalid OTP" });
    }
    if (otpRecord.usedAt) {
      throw new AppError({ statusCode: 400, code: "OTP_USED", message: "OTP already used" });
    }
    if (new Date(otpRecord.expiresAt) < new Date()) {
      throw new AppError({ statusCode: 400, code: "OTP_EXPIRED", message: "OTP has expired" });
    }

    await db.update(schema.otpCodes).set({ usedAt: new Date().toISOString() }).where(eq(schema.otpCodes.id, otpRecord.id));

    const now = new Date().toISOString();
    await db.update(schema.users).set({ verified: true, emailVerifiedAt: now, updatedAt: now })
      .where(eq(schema.users.email, input.email));

    const [user] = await db.select().from(schema.users).where(eq(schema.users.email, input.email)).limit(1);

    const accessToken = signAccessToken({ userId: user!.id, role: user!.role });
    const refreshToken = signRefreshToken({ userId: user!.id, role: user!.role });

    return {
      accessToken,
      refreshToken,
      expiresIn: 3600,
      user: {
        id: user!.id,
        name: user!.name,
        email: user!.email,
        role: user!.role,
        avatar: user!.avatar,
        phone: user!.phone,
        location: user!.location,
        createdAt: user!.createdAt,
      },
    };
  }

  async resendOtp(email: string) {
    await db.delete(schema.otpCodes).where(
      and(eq(schema.otpCodes.email, email), eq(schema.otpCodes.type, "email_verification")),
    );

    const otpCode = generateOtp();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
    await db.insert(schema.otpCodes).values({
      id: uuid(),
      email,
      code: otpCode,
      type: "email_verification",
      expiresAt,
      createdAt: new Date().toISOString(),
    });

    console.log(`[OTP] Resent verification code for ${email}: ${otpCode}`);

    return { message: `OTP resent to ${email}`, otpExpiresIn: 300 };
  }

  async login(input: LoginInput) {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.email, input.email)).limit(1);
    if (!user) {
      throw new AppError({ statusCode: 401, code: "INVALID_CREDENTIALS", message: "Invalid credentials" });
    }
    if (user.status === "blocked") {
      throw new AppError({ statusCode: 401, code: "ACCOUNT_BLOCKED", message: "Account is blocked" });
    }
    if (user.role !== input.role) {
      throw new AppError({ statusCode: 401, code: "INVALID_CREDENTIALS", message: "Invalid credentials" });
    }

    const valid = await bcrypt.compare(input.password, user.passwordHash);
    if (!valid) {
      throw new AppError({ statusCode: 401, code: "INVALID_CREDENTIALS", message: "Invalid credentials" });
    }

    const accessToken = signAccessToken({ userId: user.id, role: user.role });
    const refreshToken = signRefreshToken({ userId: user.id, role: user.role });

    return {
      accessToken,
      refreshToken,
      expiresIn: 3600,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        phone: user.phone,
        location: user.location,
        createdAt: user.createdAt,
      },
    };
  }

  async refresh(refreshToken: string) {
    try {
      const payload = verifyRefreshToken(refreshToken);
      const accessToken = signAccessToken({ userId: payload.userId, role: payload.role });
      return { accessToken, expiresIn: 3600 };
    } catch {
      throw new AppError({ statusCode: 401, code: "INVALID_TOKEN", message: "Invalid or expired refresh token" });
    }
  }

  async forgotPassword(email: string) {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
    if (user) {
      const token = uuid();
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
      await db.insert(schema.passwordResets).values({
        id: uuid(),
        email,
        token,
        expiresAt,
        createdAt: new Date().toISOString(),
      });
      console.log(`[PASSWORD RESET] Token for ${email}: ${token}`);
    }
    return { message: "If that email is registered, a reset link has been sent." };
  }

  async resetPassword(token: string, password: string) {
    const [reset] = await db.select().from(schema.passwordResets).where(eq(schema.passwordResets.token, token)).limit(1);
    if (!reset || reset.usedAt) {
      throw new AppError({ statusCode: 400, code: "INVALID_TOKEN", message: "Invalid or expired token" });
    }
    if (new Date(reset.expiresAt) < new Date()) {
      throw new AppError({ statusCode: 400, code: "TOKEN_EXPIRED", message: "Token has expired" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const now = new Date().toISOString();
    await db.update(schema.users).set({ passwordHash, updatedAt: now }).where(eq(schema.users.email, reset.email));
    await db.update(schema.passwordResets).set({ usedAt: now }).where(eq(schema.passwordResets.id, reset.id));

    return { message: "Password reset successfully" };
  }
}

export const authService = new AuthService();
