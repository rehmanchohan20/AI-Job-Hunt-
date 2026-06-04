import { DashboardService } from "./dashboard.service";

describe("DashboardService", () => {
  it("returns the approval dashboard summary from real counters", async () => {
    const prisma = {
      job: { count: jest.fn().mockResolvedValue(4) },
      jobMatch: { count: jest.fn().mockResolvedValue(2) },
      application: { count: jest.fn().mockResolvedValueOnce(1).mockResolvedValueOnce(3).mockResolvedValueOnce(0).mockResolvedValueOnce(0).mockResolvedValueOnce(1) },
      emailReply: { count: jest.fn().mockResolvedValue(5) }
    };
    const service = new DashboardService(prisma as never);

    await expect(service.summary("user-1")).resolves.toEqual({
      latestJobsFound: 4,
      excellentMatches: 2,
      waitingApproval: 1,
      applicationsSubmitted: 3,
      recruiterReplies: 5,
      interviews: 0,
      failedApplications: 0,
      followUpsDue: 1
    });
  });
});
