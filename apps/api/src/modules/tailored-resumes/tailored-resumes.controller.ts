import { Controller, Get, Param, Post, Res, UseGuards } from "@nestjs/common";
import { Response } from "express";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { AuthenticatedUser } from "../../common/types/authenticated-user";
import { TailoredResumesService } from "./tailored-resumes.service";

@UseGuards(JwtAuthGuard)
@Controller()
export class TailoredResumeAiController {
  constructor(private readonly tailoredResumesService: TailoredResumesService) {}

  @Post("ai/tailor-resume/:jobId")
  tailor(@CurrentUser() user: AuthenticatedUser, @Param("jobId") jobId: string) {
    return this.tailoredResumesService.generate(user.id, jobId);
  }
}

@UseGuards(JwtAuthGuard)
@Controller("tailored-resumes")
export class TailoredResumesController {
  constructor(private readonly tailoredResumesService: TailoredResumesService) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.tailoredResumesService.list(user.id);
  }

  @Get(":id")
  get(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.tailoredResumesService.get(user.id, id);
  }

  @Get(":id/download/pdf")
  async downloadPdf(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Res() res: Response
  ) {
    const download = await this.tailoredResumesService.getDownload(user.id, id, "pdf");
    if (download.redirectUrl) {
      res.redirect(download.redirectUrl);
      return;
    }
    if (!download.stream) {
      throw new Error("Tailored resume download stream is unavailable.");
    }
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${download.fileName}"`);
    download.stream.pipe(res);
  }

  @Get(":id/download/docx")
  async downloadDocx(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Res() res: Response
  ) {
    const download = await this.tailoredResumesService.getDownload(user.id, id, "docx");
    if (download.redirectUrl) {
      res.redirect(download.redirectUrl);
      return;
    }
    if (!download.stream) {
      throw new Error("Tailored resume download stream is unavailable.");
    }
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    res.setHeader("Content-Disposition", `attachment; filename="${download.fileName}"`);
    download.stream.pipe(res);
  }
}
