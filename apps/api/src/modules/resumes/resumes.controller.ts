import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UploadedFile,
  UseGuards,
  UseInterceptors
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { MAX_RESUME_UPLOAD_BYTES, SUPPORTED_RESUME_MIME_TYPES } from "../../config/defaults";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { AuthenticatedUser } from "../../common/types/authenticated-user";
import { UploadResumeDto } from "./dto/upload-resume.dto";
import { ResumesService } from "./resumes.service";

@UseGuards(JwtAuthGuard)
@Controller("resumes")
export class ResumesController {
  constructor(private readonly resumesService: ResumesService) {}

  @Post("upload")
  @UseInterceptors(
    FileInterceptor("file", {
      limits: { fileSize: MAX_RESUME_UPLOAD_BYTES },
      fileFilter: (_req, file, callback) => {
        if (!SUPPORTED_RESUME_MIME_TYPES.includes(file.mimetype)) {
          callback(new BadRequestException("Only PDF, DOCX, and TXT resumes are supported."), false);
          return;
        }
        callback(null, true);
      }
    })
  )
  upload(
    @CurrentUser() user: AuthenticatedUser,
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: UploadResumeDto
  ) {
    if (!file) {
      throw new BadRequestException("Resume file is required.");
    }
    return this.resumesService.upload(user.id, file, dto);
  }

  @Get()
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.resumesService.list(user.id);
  }

  @Get(":id")
  get(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.resumesService.get(user.id, id);
  }

  @Put(":id/active")
  setActive(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.resumesService.setActive(user.id, id);
  }

  @Delete(":id")
  delete(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.resumesService.delete(user.id, id);
  }

  @Post(":id/parse")
  parse(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.resumesService.parse(user.id, id);
  }

  @Get(":id/preview")
  preview(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.resumesService.preview(user.id, id);
  }
}
