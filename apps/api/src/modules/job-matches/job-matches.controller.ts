import { Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { AuthenticatedUser } from "../../common/types/authenticated-user";
import { JobMatchesService } from "./job-matches.service";

@UseGuards(JwtAuthGuard)
@Controller("matches")
export class JobMatchesController {
  constructor(private readonly matchesService: JobMatchesService) {}

  @Post("run/:jobId")
  run(@CurrentUser() user: AuthenticatedUser, @Param("jobId") jobId: string) {
    return this.matchesService.run(user.id, jobId);
  }

  @Post("run-bulk")
  runBulk(@CurrentUser() user: AuthenticatedUser) {
    return this.matchesService.runBulk(user.id);
  }

  @Get()
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.matchesService.list(user.id);
  }

  @Get("excellent")
  excellent(@CurrentUser() user: AuthenticatedUser) {
    return this.matchesService.excellent(user.id);
  }

  @Get(":id")
  get(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.matchesService.get(user.id, id);
  }
}
