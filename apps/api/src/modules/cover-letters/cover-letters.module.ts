import { Module } from "@nestjs/common";
import { AiModule } from "../ai/ai.module";
import { JobsModule } from "../jobs/jobs.module";
import { ResumesModule } from "../resumes/resumes.module";
import { StorageModule } from "../storage/storage.module";
import { CoverLettersAiController, CoverLettersController } from "./cover-letters.controller";
import { CoverLettersService } from "./cover-letters.service";

@Module({
  imports: [AiModule, JobsModule, ResumesModule, StorageModule],
  controllers: [CoverLettersAiController, CoverLettersController],
  providers: [CoverLettersService],
  exports: [CoverLettersService]
})
export class CoverLettersModule {}
