import { Body, Controller, Delete, Get, Param, Post, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { AuthenticatedUser } from "../../common/types/authenticated-user";
import { CreateManualJobDto } from "./dto/create-manual-job.dto";
import { JobsService } from "./jobs.service";

@UseGuards(JwtAuthGuard)
@Controller("jobs")
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Post("search")
  createFromManualPaste(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateManualJobDto) {
    return this.jobsService.createManual(user.id, dto);
  }

  @Post("manual")
  createManual(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateManualJobDto) {
    return this.jobsService.createManual(user.id, dto);
  }

  @Get()
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.jobsService.list(user.id);
  }

  @Get("latest")
  latest(@CurrentUser() user: AuthenticatedUser) {
    return this.jobsService.latest(user.id);
  }

  @Get("matched")
  matched(@CurrentUser() user: AuthenticatedUser) {
    return this.jobsService.matched(user.id);
  }

  @Get(":id")
  get(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.jobsService.get(user.id, id);
  }

  @Post(":id/save")
  save(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.jobsService.updateStatus(user.id, id, "SAVED");
  }

  @Post(":id/ignore")
  ignore(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.jobsService.updateStatus(user.id, id, "IGNORED");
  }

  @Delete(":id")
  delete(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.jobsService.delete(user.id, id);
  }
}
