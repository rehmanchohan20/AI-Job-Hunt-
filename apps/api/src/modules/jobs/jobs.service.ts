import { createHash } from "crypto";
import { Injectable, NotFoundException } from "@nestjs/common";
import { parseJsonArray, parseJsonText, toJsonTextArray } from "../../common/utils/json-text";
import { PrismaService } from "../../prisma/prisma.service";
import { CreateManualJobDto } from "./dto/create-manual-job.dto";

@Injectable()
export class JobsService {
  constructor(private readonly prisma: PrismaService) {}

  async createManual(userId: string, dto: CreateManualJobDto) {
    const descriptionHash = this.descriptionHash(dto.description);
    const existing = await this.prisma.job.findFirst({
      where: {
        title: dto.title.trim(),
        company: dto.company.trim(),
        descriptionHash
      },
      include: { jobMatches: { where: { userId }, orderBy: { createdAt: "desc" } } }
    });

    if (existing) {
      return {
        duplicate: true,
        job: this.serializeJob(existing)
      };
    }

    const job = await this.prisma.job.create({
      data: {
        createdByUserId: userId,
        title: dto.title.trim(),
        company: dto.company.trim(),
        location: dto.location,
        city: dto.city,
        country: dto.country,
        remoteType: dto.remoteType ?? "UNKNOWN",
        jobType: dto.jobType ?? "UNKNOWN",
        seniority: dto.seniority,
        experienceRequired: dto.experienceRequired,
        postedDate: dto.postedDate ? new Date(dto.postedDate) : null,
        source: dto.source ?? "Manual Paste",
        sourceUrl: dto.sourceUrl,
        applicationUrl: dto.applicationUrl,
        companyUrl: dto.companyUrl,
        description: dto.description,
        requiredSkills: toJsonTextArray(dto.requiredSkills ?? this.extractSkills(dto.description)),
        preferredSkills: toJsonTextArray(dto.preferredSkills),
        salary: dto.salary,
        currency: dto.currency,
        visaSponsorship: dto.visaSponsorship,
        relocation: dto.relocation,
        hrEmail: dto.hrEmail,
        descriptionHash,
        status: "FOUND"
      }
    });

    return { duplicate: false, job: this.serializeJob(job) };
  }

  async list(userId: string) {
    const jobs = await this.prisma.job.findMany({
      where: {
        OR: [{ createdByUserId: userId }, { jobMatches: { some: { userId } } }]
      },
      include: {
        jobMatches: { where: { userId }, orderBy: { createdAt: "desc" }, take: 1 }
      },
      orderBy: { createdAt: "desc" }
    });
    return jobs.map((job) => this.serializeJob(job));
  }

  async latest(userId: string) {
    const jobs = await this.prisma.job.findMany({
      where: { createdByUserId: userId },
      orderBy: { createdAt: "desc" },
      take: 25
    });
    return jobs.map((job) => this.serializeJob(job));
  }

  async matched(userId: string) {
    const jobs = await this.prisma.job.findMany({
      where: { jobMatches: { some: { userId } } },
      include: {
        jobMatches: { where: { userId }, orderBy: { matchScore: "desc" }, take: 1 }
      },
      orderBy: { updatedAt: "desc" }
    });
    return jobs.map((job) => this.serializeJob(job));
  }

  async get(userId: string, id: string) {
    const job = await this.prisma.job.findFirst({
      where: {
        id,
        OR: [{ createdByUserId: userId }, { jobMatches: { some: { userId } } }]
      },
      include: {
        jobMatches: { where: { userId }, orderBy: { createdAt: "desc" } },
        tailoredResumes: { where: { userId }, orderBy: { createdAt: "desc" } },
        coverLetters: { where: { userId }, orderBy: { createdAt: "desc" } }
      }
    });
    if (!job) {
      throw new NotFoundException("Job not found.");
    }
    return this.serializeJob(job);
  }

  async updateStatus(userId: string, id: string, status: string) {
    await this.get(userId, id);
    const job = await this.prisma.job.update({
      where: { id },
      data: { status }
    });
    return this.serializeJob(job);
  }

  async delete(userId: string, id: string) {
    const job = await this.get(userId, id);
    if (job.createdByUserId !== userId) {
      throw new NotFoundException("Only manually created jobs can be deleted by this user.");
    }
    await this.prisma.job.delete({ where: { id } });
    return { success: true };
  }

  async getForUser(userId: string, id: string) {
    return this.get(userId, id);
  }

  private descriptionHash(description: string) {
    return createHash("sha256").update(description.trim().toLowerCase()).digest("hex");
  }

  private extractSkills(description: string) {
    const known = [
      "Java",
      "Spring Boot",
      "REST",
      "SOAP",
      "Oracle SQL",
      "MySQL",
      "PostgreSQL",
      "Hibernate",
      "JPA",
      "Microservices",
      "Docker",
      "Kafka",
      "RabbitMQ",
      "CI/CD",
      "Git",
      "Linux",
      "Tomcat",
      "Maven",
      "JWT",
      "Spring Security"
    ];
    const lower = description.toLowerCase();
    return known.filter((skill) => lower.includes(skill.toLowerCase()));
  }

  private serializeJob<T extends {
    requiredSkills: string;
    preferredSkills: string;
    jobMatches?: Array<{
      matchedSkills: string;
      missingSkills: string;
      riskFlags: string;
      suggestedResumeChanges: string;
    }>;
    tailoredResumes?: Array<{
      content: string;
      atsKeywords: string;
      missingKeywords: string;
      differenceReport: string;
    }>;
  }>(job: T) {
    return {
      ...job,
      requiredSkills: parseJsonArray(job.requiredSkills),
      preferredSkills: parseJsonArray(job.preferredSkills),
      jobMatches: job.jobMatches?.map((match) => ({
        ...match,
        matchedSkills: parseJsonArray(match.matchedSkills),
        missingSkills: parseJsonArray(match.missingSkills),
        riskFlags: parseJsonArray(match.riskFlags),
        suggestedResumeChanges: parseJsonArray(match.suggestedResumeChanges)
      })),
      tailoredResumes: job.tailoredResumes?.map((resume) => ({
        ...resume,
        content: parseJsonText(resume.content, {}),
        atsKeywords: parseJsonArray(resume.atsKeywords),
        missingKeywords: parseJsonArray(resume.missingKeywords),
        differenceReport: parseJsonArray(resume.differenceReport)
      }))
    };
  }
}
