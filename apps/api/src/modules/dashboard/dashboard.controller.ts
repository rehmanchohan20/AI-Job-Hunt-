import { Controller, Get, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { AuthenticatedUser } from "../../common/types/authenticated-user";
import { DashboardService } from "./dashboard.service";

@UseGuards(JwtAuthGuard)
@Controller("dashboard")
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get("summary")
  summary(@CurrentUser() user: AuthenticatedUser) {
    return this.dashboardService.summary(user.id);
  }

  @Get("applications-by-country")
  applicationsByCountry(@CurrentUser() user: AuthenticatedUser) {
    return this.dashboardService.applicationsByCountry(user.id);
  }

  @Get("applications-by-status")
  applicationsByStatus(@CurrentUser() user: AuthenticatedUser) {
    return this.dashboardService.applicationsByStatus(user.id);
  }

  @Get("applications-by-source")
  applicationsBySource(@CurrentUser() user: AuthenticatedUser) {
    return this.dashboardService.applicationsBySource(user.id);
  }

  @Get("timeline")
  timeline(@CurrentUser() user: AuthenticatedUser) {
    return this.dashboardService.timeline(user.id);
  }
}
