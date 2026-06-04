import { Injectable, NotFoundException } from "@nestjs/common";
import { parseJsonArray, toJsonTextArray } from "../../common/utils/json-text";
import { PrismaService } from "../../prisma/prisma.service";
import { AiService } from "../ai/ai.service";
import { JobsService } from "../jobs/jobs.service";
import { ResumesService } from "../resumes/resumes.service";

@Injectable()
export class JobMatchesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AiService,
    private readonly jobsService: JobsService,
    private readonly resumesService: ResumesService
  ) {}

  async run(userId: string, jobId: string) {
    const [job, resume] = await Promise.all([
      this.jobsService.getForUser(userId, jobId),
      this.resumesService.getActiveResume(userId)
    ]);

    const result = await this.aiService.matchJob(resume.extractedText, job.description);
    const match = await this.prisma.jobMatch.upsert({
      where: {
        userId_resumeId_jobId: {
          userId,
          resumeId: resume.id,
          jobId
        }
      },
      update: {
        matchScore: result.matchScore,
        fitCategory: result.fitCategory,
        recommendation: result.recommendation,
        matchedSkills: toJsonTextArray(result.matchedSkills),
        missingSkills: toJsonTextArray(result.missingSkills),
        domainMatch: result.domainMatch,
        experienceMatch: result.experienceMatch,
        locationMatch: result.locationMatch,
        visaRelocationMatch: result.visaRelocationMatch,
        aiReason: result.reason,
        riskFlags: toJsonTextArray(result.riskFlags),
        suggestedResumeChanges: toJsonTextArray(result.suggestedResumeChanges)
      },
      create: {
        userId,
        resumeId: resume.id,
        jobId,
        matchScore: result.matchScore,
        fitCategory: result.fitCategory,
        recommendation: result.recommendation,
        matchedSkills: toJsonTextArray(result.matchedSkills),
        missingSkills: toJsonTextArray(result.missingSkills),
        domainMatch: result.domainMatch,
        experienceMatch: result.experienceMatch,
        locationMatch: result.locationMatch,
        visaRelocationMatch: result.visaRelocationMatch,
        aiReason: result.reason,
        riskFlags: toJsonTextArray(result.riskFlags),
        suggestedResumeChanges: toJsonTextArray(result.suggestedResumeChanges)
      },
      include: { job: true, resume: true }
    });

    await this.prisma.job.update({
      where: { id: jobId },
      data: { status: "MATCHED" }
    });

    return this.serializeMatch(match);
  }

  async runBulk(userId: string) {
    const jobs = await this.prisma.job.findMany({
      where: { createdByUserId: userId, status: { notIn: ["IGNORED", "DUPLICATE"] } },
      orderBy: { createdAt: "desc" },
      take: 20
    });

    const results = [];
    for (const job of jobs) {
      results.push(await this.run(userId, job.id));
    }
    return results;
  }

  async list(userId: string) {
    const matches = await this.prisma.jobMatch.findMany({
      where: { userId },
      include: { job: true, resume: true },
      orderBy: { createdAt: "desc" }
    });
    return matches.map((match) => this.serializeMatch(match));
  }

  async excellent(userId: string) {
    const matches = await this.prisma.jobMatch.findMany({
      where: { userId, fitCategory: "EXCELLENT_MATCH" },
      include: { job: true, resume: true },
      orderBy: { matchScore: "desc" }
    });
    return matches.map((match) => this.serializeMatch(match));
  }

  async get(userId: string, id: string) {
    const match = await this.prisma.jobMatch.findFirst({
      where: { userId, id },
      include: { job: true, resume: true }
    });
    if (!match) {
      throw new NotFoundException("Job match not found.");
    }
    return this.serializeMatch(match);
  }

  private serializeMatch<T extends {
    matchedSkills: string;
    missingSkills: string;
    riskFlags: string;
    suggestedResumeChanges: string;
  }>(match: T) {
    return {
      ...match,
      matchedSkills: parseJsonArray(match.matchedSkills),
      missingSkills: parseJsonArray(match.missingSkills),
      riskFlags: parseJsonArray(match.riskFlags),
      suggestedResumeChanges: parseJsonArray(match.suggestedResumeChanges)
    };
  }
}
