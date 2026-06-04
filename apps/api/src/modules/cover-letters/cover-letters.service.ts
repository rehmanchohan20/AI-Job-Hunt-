import { ReadStream } from "fs";
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { AiService } from "../ai/ai.service";
import { JobsService } from "../jobs/jobs.service";
import { ResumesService } from "../resumes/resumes.service";
import { DocumentGeneratorService } from "../storage/document-generator.service";
import { StorageService } from "../storage/storage.service";

type DownloadResult =
  | { redirectUrl: string; fileName?: never; stream?: never }
  | { redirectUrl?: never; fileName: string; stream: ReadStream };

@Injectable()
export class CoverLettersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AiService,
    private readonly jobsService: JobsService,
    private readonly resumesService: ResumesService,
    private readonly documents: DocumentGeneratorService,
    private readonly storage: StorageService
  ) {}

  async generate(userId: string, jobId: string) {
    const [job, resume] = await Promise.all([
      this.jobsService.getForUser(userId, jobId),
      this.resumesService.getActiveResume(userId)
    ]);
    const generated = await this.aiService.generateCoverLetter({
      resumeText: resume.extractedText,
      company: job.company,
      jobTitle: job.title,
      jobDescription: job.description
    });
    const pdf = await this.documents.coverLetterPdf(generated.coverLetter);
    const fileUrlPdf = await this.storage.uploadBuffer({
      buffer: pdf,
      fileName: `${job.company}-${job.title}-cover-letter.pdf`,
      folder: `generated/${userId}`,
      mimeType: "application/pdf"
    });

    return this.prisma.coverLetter.create({
      data: {
        userId,
        jobId,
        content: generated.coverLetter,
        fileUrlPdf,
        tone: "professional"
      },
      include: { job: true }
    });
  }

  list(userId: string) {
    return this.prisma.coverLetter.findMany({
      where: { userId },
      include: { job: true },
      orderBy: { createdAt: "desc" }
    });
  }

  async get(userId: string, id: string) {
    const record = await this.prisma.coverLetter.findFirst({
      where: { id, userId },
      include: { job: true }
    });
    if (!record) {
      throw new NotFoundException("Cover letter not found.");
    }
    return record;
  }

  async getDownload(userId: string, id: string): Promise<DownloadResult> {
    const record = await this.get(userId, id);
    if (!record.fileUrlPdf) {
      throw new BadRequestException("Cover letter PDF is not available.");
    }

    if (!this.storage.isLocalUrl(record.fileUrlPdf)) {
      return { redirectUrl: record.fileUrlPdf };
    }

    const file = await this.storage.readLocalFile(record.fileUrlPdf);
    return { fileName: file.fileName, stream: file.stream };
  }
}
