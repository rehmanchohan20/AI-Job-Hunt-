import { Controller, Get, Param, Post, Res, UseGuards } from "@nestjs/common";
import { Response } from "express";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { AuthenticatedUser } from "../../common/types/authenticated-user";
import { CoverLettersService } from "./cover-letters.service";

@UseGuards(JwtAuthGuard)
@Controller()
export class CoverLettersAiController {
  constructor(private readonly coverLettersService: CoverLettersService) {}

  @Post("ai/generate-cover-letter/:jobId")
  generate(@CurrentUser() user: AuthenticatedUser, @Param("jobId") jobId: string) {
    return this.coverLettersService.generate(user.id, jobId);
  }
}

@UseGuards(JwtAuthGuard)
@Controller("cover-letters")
export class CoverLettersController {
  constructor(private readonly coverLettersService: CoverLettersService) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.coverLettersService.list(user.id);
  }

  @Get(":id")
  get(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.coverLettersService.get(user.id, id);
  }

  @Get(":id/download/pdf")
  async downloadPdf(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Res() res: Response
  ) {
    const download = await this.coverLettersService.getDownload(user.id, id);
    if (download.redirectUrl) {
      res.redirect(download.redirectUrl);
      return;
    }
    if (!download.stream) {
      throw new Error("Cover letter download stream is unavailable.");
    }
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${download.fileName}"`);
    download.stream.pipe(res);
  }
}
