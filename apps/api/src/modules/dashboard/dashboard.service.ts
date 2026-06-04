import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

type DashboardSummary = {
  latestJobsFound: number;
  excellentMatches: number;
  waitingApproval: number;
  applicationsSubmitted: number;
  recruiterReplies: number;
  interviews: number;
  failedApplications: number;
  followUpsDue: number;
};

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async summary(userId: string): Promise<DashboardSummary> {
    const now = new Date();
    const [
      latestJobsFound,
      excellentMatches,
      waitingApproval,
      applicationsSubmitted,
      recruiterReplies,
      interviews,
      failedApplications,
      followUpsDue
    ] = await Promise.all([
      this.prisma.job.count({ where: { createdByUserId: userId } }),
      this.prisma.jobMatch.count({ where: { userId, fitCategory: "EXCELLENT_MATCH" } }),
      this.prisma.application.count({ where: { userId, status: "WAITING_APPROVAL" } }),
      this.prisma.application.count({ where: { userId, status: "APPLIED" } }),
      this.prisma.emailReply.count({ where: { application: { userId } } }),
      this.prisma.application.count({ where: { userId, status: "INTERVIEW" } }),
      this.prisma.application.count({ where: { userId, status: "FAILED" } }),
      this.prisma.application.count({
        where: { userId, followUpDate: { lte: now }, status: { notIn: ["REJECTED", "OFFER"] } }
      })
    ]);

    return {
      latestJobsFound,
      excellentMatches,
      waitingApproval,
      applicationsSubmitted,
      recruiterReplies,
      interviews,
      failedApplications,
      followUpsDue
    };
  }

  async applicationsByCountry(userId: string) {
    const rows = await this.prisma.application.groupBy({
      by: ["jobId"],
      where: { userId },
      _count: { _all: true }
    });
    const jobs = await this.prisma.job.findMany({
      where: { id: { in: rows.map((row) => row.jobId) } },
      select: { id: true, country: true }
    });
    return rows.map((row) => ({
      country: jobs.find((job) => job.id === row.jobId)?.country ?? "Unknown",
      count: row._count._all
    }));
  }

  applicationsByStatus(userId: string) {
    return this.prisma.application.groupBy({
      by: ["status"],
      where: { userId },
      _count: { _all: true }
    });
  }

  async applicationsBySource(userId: string) {
    const applications = await this.prisma.application.findMany({
      where: { userId },
      include: { job: { select: { source: true } } }
    });
    const counts = new Map<string, number>();
    for (const application of applications) {
      const source = application.job.source ?? "Unknown";
      counts.set(source, (counts.get(source) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([source, count]) => ({ source, count }));
  }

  timeline(userId: string) {
    return this.prisma.application.findMany({
      where: { userId },
      include: { job: true },
      orderBy: { createdAt: "desc" },
      take: 50
    });
  }
}
