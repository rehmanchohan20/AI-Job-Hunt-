import { ReadStream } from "fs";
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { parseJsonArray, parseJsonText, toJsonText, toJsonTextArray } from "../../common/utils/json-text";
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
export class TailoredResumesService {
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
    const tailored = await this.aiService.tailorResume(resume.extractedText, job.description);
    const pdf = await this.documents.resumePdf(tailored);
    const docx = await this.documents.resumeDocx(tailored);

    const [fileUrlPdf, fileUrlDocx] = await Promise.all([
      this.storage.uploadBuffer({
        buffer: pdf,
        fileName: `${job.company}-${job.title}-tailored-resume.pdf`,
        folder: `generated/${userId}`,
        mimeType: "application/pdf"
      }),
      this.storage.uploadBuffer({
        buffer: docx,
        fileName: `${job.company}-${job.title}-tailored-resume.docx`,
        folder: `generated/${userId}`,
        mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      })
    ]);

    const created = await this.prisma.tailoredResume.create({
      data: {
        userId,
        jobId,
        resumeId: resume.id,
        content: toJsonText(tailored) ?? "{}",
        fileUrlPdf,
        fileUrlDocx,
        atsScore: tailored.atsScore,
        atsKeywords: toJsonTextArray(tailored.atsKeywords),
        missingKeywords: toJsonTextArray(tailored.missingKeywords),
        differenceReport: toJsonTextArray(tailored.differenceReport)
      },
      include: { job: true, resume: true }
    });
    return this.serializeTailoredResume(created);
  }

  async list(userId: string) {
    const records = await this.prisma.tailoredResume.findMany({
      where: { userId },
      include: { job: true, resume: true },
      orderBy: { createdAt: "desc" }
    });
    return records.map((record) => this.serializeTailoredResume(record));
  }

  async get(userId: string, id: string) {
    const record = await this.prisma.tailoredResume.findFirst({
      where: { id, userId },
      include: { job: true, resume: true }
    });
    if (!record) {
      throw new NotFoundException("Tailored resume not found.");
    }
    return this.serializeTailoredResume(record);
  }

  async getDownload(userId: string, id: string, type: "pdf" | "docx"): Promise<DownloadResult> {
    const record = await this.get(userId, id);
    const fileUrl = type === "pdf" ? record.fileUrlPdf : record.fileUrlDocx;
    if (!fileUrl) {
      throw new BadRequestException(`Tailored resume ${type.toUpperCase()} is not available.`);
    }

    if (!this.storage.isLocalUrl(fileUrl)) {
      return { redirectUrl: fileUrl };
    }

    const file = await this.storage.readLocalFile(fileUrl);
    return { fileName: file.fileName, stream: file.stream };
  }

  private serializeTailoredResume<T extends {
    content: string;
    atsKeywords: string;
    missingKeywords: string;
    differenceReport: string;
  }>(record: T) {
    return {
      ...record,
      content: parseJsonText(record.content, {}),
      atsKeywords: parseJsonArray(record.atsKeywords),
      missingKeywords: parseJsonArray(record.missingKeywords),
      differenceReport: parseJsonArray(record.differenceReport)
    };
  }
}
