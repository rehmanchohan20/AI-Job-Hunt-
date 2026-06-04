import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { parseJsonText, toJsonText } from "../../common/utils/json-text";
import { PrismaService } from "../../prisma/prisma.service";
import { StorageService } from "../storage/storage.service";
import { UploadResumeDto } from "./dto/upload-resume.dto";
import { ResumeParserService } from "./resume-parser.service";

@Injectable()
export class ResumesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly parser: ResumeParserService,
    private readonly storage: StorageService
  ) {}

  async upload(userId: string, file: Express.Multer.File, dto: UploadResumeDto) {
    const fileType = this.fileType(file.mimetype);
    const extractedText = await this.parser.extractText(file);
    if (!extractedText) {
      throw new BadRequestException("The uploaded resume did not contain readable text.");
    }

    const fileUrl = await this.storage.uploadBuffer({
      buffer: file.buffer,
      fileName: file.originalname,
      folder: `resumes/${userId}`,
      mimeType: file.mimetype
    });

    const existingCount = await this.prisma.resume.count({ where: { userId } });
    const shouldBeActive = existingCount === 0;

    if (shouldBeActive) {
      await this.prisma.resume.updateMany({
        where: { userId, isActive: true },
        data: { isActive: false }
      });
    }

    const created = await this.prisma.resume.create({
      data: {
        userId,
        fileName: file.originalname,
        fileUrl,
        fileType,
        extractedText,
        parsedJson: toJsonText(await this.parser.parseStructuredText(extractedText)),
        isActive: shouldBeActive,
        versionName: dto.versionName
      }
    });
    return this.serializeResume(created);
  }

  async list(userId: string) {
    const resumes = await this.prisma.resume.findMany({
      where: { userId },
      orderBy: [{ isActive: "desc" }, { createdAt: "desc" }]
    });
    return resumes.map((resume) => this.serializeResume(resume));
  }

  async get(userId: string, id: string) {
    const resume = await this.prisma.resume.findFirst({ where: { id, userId } });
    if (!resume) {
      throw new NotFoundException("Resume not found.");
    }
    return this.serializeResume(resume);
  }

  async setActive(userId: string, id: string) {
    await this.get(userId, id);
    await this.prisma.$transaction([
      this.prisma.resume.updateMany({
        where: { userId, isActive: true },
        data: { isActive: false }
      }),
      this.prisma.resume.update({
        where: { id },
        data: { isActive: true }
      })
    ]);

    return this.get(userId, id);
  }

  async delete(userId: string, id: string) {
    await this.get(userId, id);
    await this.prisma.resume.delete({ where: { id } });
    const active = await this.prisma.resume.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" }
    });
    if (active) {
      await this.prisma.resume.update({ where: { id: active.id }, data: { isActive: true } });
    }
    return { success: true };
  }

  async parse(userId: string, id: string) {
    const resume = await this.get(userId, id);
    const parsedJson = await this.parser.parseStructuredText(resume.extractedText);
    const updated = await this.prisma.resume.update({
      where: { id },
      data: { parsedJson: toJsonText(parsedJson) }
    });
    return this.serializeResume(updated);
  }

  async preview(userId: string, id: string) {
    const resume = await this.get(userId, id);
    return {
      id: resume.id,
      fileName: resume.fileName,
      versionName: resume.versionName,
      isActive: resume.isActive,
      extractedText: resume.extractedText,
      parsedJson: resume.parsedJson
    };
  }

  async getActiveResume(userId: string) {
    const resume = await this.prisma.resume.findFirst({
      where: { userId, isActive: true },
      orderBy: { createdAt: "desc" }
    });
    if (!resume) {
      throw new BadRequestException("Upload and activate a master resume before running AI actions.");
    }
    return resume;
  }

  private fileType(mimeType: string) {
    if (mimeType === "application/pdf") return "PDF";
    if (mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
      return "DOCX";
    }
    if (mimeType === "text/plain") return "TXT";
    throw new BadRequestException("Unsupported resume file type.");
  }

  private serializeResume<T extends { parsedJson: string | null }>(resume: T) {
    return {
      ...resume,
      parsedJson: parseJsonText(resume.parsedJson, null)
    };
  }
}
