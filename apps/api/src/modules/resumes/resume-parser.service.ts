import { BadRequestException, Injectable } from "@nestjs/common";
import mammoth from "mammoth";
import pdfParse from "pdf-parse";
import { AiService } from "../ai/ai.service";

@Injectable()
export class ResumeParserService {
  constructor(private readonly aiService: AiService) {}

  async extractText(file: Express.Multer.File) {
    if (file.mimetype === "text/plain") {
      return file.buffer.toString("utf8").trim();
    }

    if (file.mimetype === "application/pdf") {
      const parsed = await pdfParse(file.buffer);
      return parsed.text.trim();
    }

    if (file.mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
      const parsed = await mammoth.extractRawText({ buffer: file.buffer });
      return parsed.value.trim();
    }

    throw new BadRequestException("Unsupported resume file type.");
  }

  async parseStructuredText(text: string) {
    if (!text.trim()) {
      throw new BadRequestException("Resume text is empty after extraction.");
    }

    return this.aiService.parseResume(text);
  }
}
