import { randomUUID } from "crypto";
import { BadRequestException, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { User } from "@prisma/client";
import * as bcrypt from "bcryptjs";
import { toJsonTextArray } from "../../common/utils/json-text";
import {
  DEFAULT_SEARCH_SCHEDULE,
  DEFAULT_TARGET_LOCATIONS,
  DEFAULT_TARGET_ROLES
} from "../../config/defaults";
import { PrismaService } from "../../prisma/prisma.service";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";

type RefreshPayload = {
  sub: string;
  jti: string;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new BadRequestException("An account with this email already exists.");
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: {
        fullName: dto.fullName.trim(),
        email,
        passwordHash,
        phone: dto.phone,
        linkedinUrl: dto.linkedinUrl,
        githubUrl: dto.githubUrl,
        portfolioUrl: dto.portfolioUrl,
        currentLocation: dto.currentLocation ?? "Karachi, Pakistan",
        currentRole: dto.currentRole ?? "Java Backend Developer",
        yearsOfExperience: dto.yearsOfExperience ?? 1,
        profile: {
          create: {
            targetRoles: toJsonTextArray([...DEFAULT_TARGET_ROLES]),
            targetLocations: toJsonTextArray([...DEFAULT_TARGET_LOCATIONS]),
            willingToRelocate: true,
            requiresSponsorship: false,
            defaultCoverLetterTone: "professional"
          }
        },
        appSettings: {
          create: {
            aiProvider: "OPENAI",
            requireApproval: true,
            searchSchedule: DEFAULT_SEARCH_SCHEDULE,
            autoGenerateResume: true,
            autoGenerateCoverLetter: true,
            emailApplicationsEnabled: false,
            playwrightEnabled: false
          }
        },
        searchKeywords: {
          createMany: {
            data: DEFAULT_TARGET_ROLES.map((keyword) => ({
              keyword,
              isActive: true
            }))
          }
        }
      }
    });

    return this.issueTokenPair(user);
  }

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    const passwordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordValid) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    return this.issueTokenPair(user);
  }

  async refresh(refreshToken: string) {
    const payload = await this.verifyRefreshToken(refreshToken);
    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { id: payload.jti },
      include: { user: true }
    });
    if (!storedToken || storedToken.revokedAt || storedToken.expiresAt < new Date()) {
      throw new UnauthorizedException("Refresh token is no longer valid.");
    }

    const tokenMatches = await bcrypt.compare(refreshToken, storedToken.tokenHash);
    if (!tokenMatches) {
      throw new UnauthorizedException("Refresh token is no longer valid.");
    }

    await this.prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revokedAt: new Date() }
    });

    return this.issueTokenPair(storedToken.user, storedToken.id);
  }

  async logout(userId: string, refreshToken?: string) {
    if (!refreshToken) {
      await this.prisma.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() }
      });
      return { success: true };
    }

    const payload = await this.verifyRefreshToken(refreshToken);
    await this.prisma.refreshToken.updateMany({
      where: { id: payload.jti, userId },
      data: { revokedAt: new Date() }
    });
    return { success: true };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        appSettings: true
      }
    });
    if (!user) {
      throw new UnauthorizedException("Authenticated user no longer exists.");
    }

    return this.serializeUser(user);
  }

  private async issueTokenPair(user: User, replacedById?: string) {
    const accessToken = await this.jwtService.signAsync(
      {
        sub: user.id,
        email: user.email,
        role: user.role
      },
      {
        secret: this.config.get<string>("JWT_ACCESS_SECRET", "dev-access-secret"),
        expiresIn: this.durationToSeconds(this.config.get<string>("JWT_ACCESS_EXPIRES_IN", "15m"))
      }
    );

    const refreshTokenId = randomUUID();
    const refreshExpiresIn = this.config.get<string>("JWT_REFRESH_EXPIRES_IN", "30d");
    const refreshToken = await this.jwtService.signAsync(
      { sub: user.id, jti: refreshTokenId },
      {
        secret: this.config.get<string>("JWT_REFRESH_SECRET", "dev-refresh-secret"),
        expiresIn: this.durationToSeconds(refreshExpiresIn)
      }
    );

    await this.prisma.refreshToken.create({
      data: {
        id: refreshTokenId,
        userId: user.id,
        tokenHash: await bcrypt.hash(refreshToken, 12),
        expiresAt: this.addDuration(new Date(), refreshExpiresIn),
        replacedById
      }
    });

    return {
      accessToken,
      refreshToken,
      user: this.serializeUser(user)
    };
  }

  private async verifyRefreshToken(refreshToken: string): Promise<RefreshPayload> {
    try {
      return await this.jwtService.verifyAsync<RefreshPayload>(refreshToken, {
        secret: this.config.get<string>("JWT_REFRESH_SECRET", "dev-refresh-secret")
      });
    } catch {
      throw new UnauthorizedException("Refresh token is invalid or expired.");
    }
  }

  private serializeUser(user: Pick<User, "id" | "email" | "fullName" | "role" | "phone" | "currentLocation" | "currentRole" | "yearsOfExperience">) {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      phone: user.phone,
      currentLocation: user.currentLocation,
      currentRole: user.currentRole,
      yearsOfExperience: user.yearsOfExperience
    };
  }

  private addDuration(date: Date, duration: string) {
    const match = duration.match(/^(\d+)([smhd])$/);
    if (!match) {
      return new Date(date.getTime() + 30 * 24 * 60 * 60 * 1000);
    }
    const value = Number(match[1]);
    const unit = match[2];
    const multiplier = unit === "s" ? 1000 : unit === "m" ? 60_000 : unit === "h" ? 3_600_000 : 86_400_000;
    return new Date(date.getTime() + value * multiplier);
  }

  private durationToSeconds(duration: string) {
    const match = duration.match(/^(\d+)([smhd])$/);
    if (!match) return 900;
    const value = Number(match[1]);
    const unit = match[2];
    if (unit === "s") return value;
    if (unit === "m") return value * 60;
    if (unit === "h") return value * 60 * 60;
    return value * 24 * 60 * 60;
  }
}
