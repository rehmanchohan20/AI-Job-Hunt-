import { Module } from "@nestjs/common";
import { AiModule } from "../ai/ai.module";
import { JobsModule } from "../jobs/jobs.module";
import { ResumesModule } from "../resumes/resumes.module";
import { JobMatchesController } from "./job-matches.controller";
import { JobMatchesService } from "./job-matches.service";

@Module({
  imports: [AiModule, JobsModule, ResumesModule],
  controllers: [JobMatchesController],
  providers: [JobMatchesService],
  exports: [JobMatchesService]
})
export class JobMatchesModule {}
