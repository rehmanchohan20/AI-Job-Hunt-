import { Injectable, NotFoundException } from "@nestjs/common";
import { parseJsonArray, parseJsonText, toJsonText, toJsonTextArray } from "../../common/utils/json-text";
import { PrismaService } from "../../prisma/prisma.service";
import { UpdatePreferencesDto } from "./dto/update-preferences.dto";
import { UpdateProfileDto } from "./dto/update-profile.dto";

@Injectable()
export class ProfileService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        appSettings: true,
        searchKeywords: { where: { isActive: true }, orderBy: { createdAt: "asc" } }
      }
    });
    if (!user) {
      throw new NotFoundException("Profile not found.");
    }

    return this.serializeProfile(user);
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const {
      targetRoles,
      targetLocations,
      expectedSalary,
      currentSalary,
      noticePeriod,
      visaStatus,
      requiresSponsorship,
      willingToRelocate,
      workAuthorization,
      defaultCoverLetterTone,
      applicationAnswersJson,
      ...userFields
    } = dto;

    await this.prisma.user.update({
      where: { id: userId },
      data: userFields
    });

    await this.prisma.userProfile.upsert({
      where: { userId },
      update: {
        targetRoles: targetRoles ? toJsonTextArray(targetRoles) : undefined,
        targetLocations: targetLocations ? toJsonTextArray(targetLocations) : undefined,
        expectedSalary,
        currentSalary,
        noticePeriod,
        visaStatus,
        requiresSponsorship,
        willingToRelocate,
        workAuthorization: toJsonText(workAuthorization),
        defaultCoverLetterTone,
        applicationAnswersJson: toJsonText(applicationAnswersJson)
      },
      create: {
        userId,
        targetRoles: toJsonTextArray(targetRoles),
        targetLocations: toJsonTextArray(targetLocations),
        expectedSalary,
        currentSalary,
        noticePeriod,
        visaStatus,
        requiresSponsorship: requiresSponsorship ?? false,
        willingToRelocate: willingToRelocate ?? true,
        workAuthorization: toJsonText(workAuthorization),
        defaultCoverLetterTone,
        applicationAnswersJson: toJsonText(applicationAnswersJson)
      }
    });

    return this.getProfile(userId);
  }

  async updatePreferences(userId: string, dto: UpdatePreferencesDto) {
    await this.prisma.userProfile.upsert({
      where: { userId },
      update: {
        targetRoles: dto.targetRoles ? toJsonTextArray(dto.targetRoles) : undefined,
        targetLocations: dto.targetLocations ? toJsonTextArray(dto.targetLocations) : undefined,
        defaultCoverLetterTone: dto.defaultCoverLetterTone,
        willingToRelocate: dto.willingToRelocate,
        requiresSponsorship: dto.requiresSponsorship,
        workAuthorization: toJsonText(dto.workAuthorization)
      },
      create: {
        userId,
        targetRoles: toJsonTextArray(dto.targetRoles),
        targetLocations: toJsonTextArray(dto.targetLocations),
        defaultCoverLetterTone: dto.defaultCoverLetterTone,
        willingToRelocate: dto.willingToRelocate ?? true,
        requiresSponsorship: dto.requiresSponsorship ?? false,
        workAuthorization: toJsonText(dto.workAuthorization)
      }
    });

    return this.getProfile(userId);
  }

  async updateApplicationAnswers(userId: string, applicationAnswersJson: Record<string, unknown>) {
    await this.prisma.userProfile.upsert({
      where: { userId },
      update: { applicationAnswersJson: toJsonText(applicationAnswersJson) },
      create: {
        userId,
        targetRoles: "[]",
        targetLocations: "[]",
        applicationAnswersJson: toJsonText(applicationAnswersJson)
      }
    });

    return this.getProfile(userId);
  }

  private serializeProfile<T extends { profile?: {
    targetRoles: string;
    targetLocations: string;
    workAuthorization: string | null;
    applicationAnswersJson: string | null;
  } | null } | null>(user: T) {
    if (!user) return user;
    const profile = "profile" in user ? user.profile : null;
    return {
      ...user,
      profile: profile
        ? {
            ...profile,
            targetRoles: parseJsonArray(profile.targetRoles),
            targetLocations: parseJsonArray(profile.targetLocations),
            workAuthorization: parseJsonText<Record<string, unknown> | null>(profile.workAuthorization, null),
            applicationAnswersJson: parseJsonText<Record<string, unknown> | null>(
              profile.applicationAnswersJson,
              null
            )
          }
        : profile
    };
  }
}
