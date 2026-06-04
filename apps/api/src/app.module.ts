import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ThrottlerModule } from "@nestjs/throttler";
import { AppController } from "./app.controller";
import { validateEnv } from "./config/env.validation";
import { PrismaModule } from "./prisma/prisma.module";
import { AiModule } from "./modules/ai/ai.module";
import { AuthModule } from "./modules/auth/auth.module";
import { CoverLettersModule } from "./modules/cover-letters/cover-letters.module";
import { DashboardModule } from "./modules/dashboard/dashboard.module";
import { JobMatchesModule } from "./modules/job-matches/job-matches.module";
import { JobsModule } from "./modules/jobs/jobs.module";
import { ProfileModule } from "./modules/profile/profile.module";
import { ResumesModule } from "./modules/resumes/resumes.module";
import { StorageModule } from "./modules/storage/storage.module";
import { TailoredResumesModule } from "./modules/tailored-resumes/tailored-resumes.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60_000,
        limit: 60
      }
    ]),
    PrismaModule,
    StorageModule,
    AuthModule,
    ProfileModule,
    ResumesModule,
    JobsModule,
    AiModule,
    JobMatchesModule,
    TailoredResumesModule,
    CoverLettersModule,
    DashboardModule
  ],
  controllers: [AppController]
})
export class AppModule {}
