import { Module } from "@nestjs/common";
import { AiModule } from "../ai/ai.module";
import { JobsModule } from "../jobs/jobs.module";
import { ResumesModule } from "../resumes/resumes.module";
import { StorageModule } from "../storage/storage.module";
import { TailoredResumeAiController, TailoredResumesController } from "./tailored-resumes.controller";
import { TailoredResumesService } from "./tailored-resumes.service";

@Module({
  imports: [AiModule, JobsModule, ResumesModule, StorageModule],
  controllers: [TailoredResumeAiController, TailoredResumesController],
  providers: [TailoredResumesService],
  exports: [TailoredResumesService]
})
export class TailoredResumesModule {}
