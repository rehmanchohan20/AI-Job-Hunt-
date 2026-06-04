import { Injectable } from "@nestjs/common";
import { Document, Packer, Paragraph, TextRun } from "docx";
import PDFDocument from "pdfkit";

export type TailoredResumeContent = {
  professionalSummary?: string;
  skills?: string[];
  experience?: string[];
  projects?: string[];
  education?: string[];
};

@Injectable()
export class DocumentGeneratorService {
  async resumePdf(content: TailoredResumeContent) {
    return this.createPdfBuffer(this.resumeLines(content));
  }

  async coverLetterPdf(content: string) {
    return this.createPdfBuffer(content.split(/\r?\n/).filter(Boolean));
  }

  async resumeDocx(content: TailoredResumeContent) {
    const doc = new Document({
      sections: [
        {
          children: this.resumeLines(content).map(
            (line) =>
              new Paragraph({
                children: [new TextRun(line)]
              })
          )
        }
      ]
    });

    return Buffer.from(await Packer.toBuffer(doc));
  }

  private resumeLines(content: TailoredResumeContent) {
    const lines: string[] = [];
    if (content.professionalSummary) {
      lines.push("Professional Summary", content.professionalSummary, "");
    }
    this.addSection(lines, "Skills", content.skills);
    this.addSection(lines, "Experience", content.experience);
    this.addSection(lines, "Projects", content.projects);
    this.addSection(lines, "Education", content.education);
    return lines.filter((line, index) => line.trim() || index < lines.length - 1);
  }

  private addSection(lines: string[], title: string, items?: string[]) {
    if (!items?.length) {
      return;
    }
    lines.push(title);
    for (const item of items) {
      lines.push(`- ${item}`);
    }
    lines.push("");
  }

  private createPdfBuffer(lines: string[]): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 48 });
      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);
      doc.fontSize(11);
      for (const line of lines) {
        if (line.trim() === "") {
          doc.moveDown(0.5);
        } else if (!line.startsWith("-") && line.length < 48) {
          doc.font("Helvetica-Bold").text(line);
          doc.font("Helvetica").moveDown(0.25);
        } else {
          doc.text(line, { lineGap: 3 });
        }
      }
      doc.end();
    });
  }
}
