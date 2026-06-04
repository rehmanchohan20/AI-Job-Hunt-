import { Module } from "@nestjs/common";
import { MulterModule } from "@nestjs/platform-express";
import { AiModule } from "../ai/ai.module";
import { StorageModule } from "../storage/storage.module";
import { ResumeParserService } from "./resume-parser.service";
import { ResumesController } from "./resumes.controller";
import { ResumesService } from "./resumes.service";

@Module({
  imports: [
    MulterModule.register({
      storage: undefined
    }),
    AiModule,
    StorageModule
  ],
  controllers: [ResumesController],
  providers: [ResumesService, ResumeParserService],
  exports: [ResumesService, ResumeParserService]
})
export class ResumesModule {}
