import { JobsService } from "./jobs.service";

describe("JobsService", () => {
  it("creates manual jobs with extracted required skills and duplicate hash", async () => {
    const prisma = {
      job: {
        findFirst: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockImplementation(({ data }) => Promise.resolve({ id: "job-1", ...data }))
      }
    };
    const service = new JobsService(prisma as never);
    const result = await service.createManual("user-1", {
      title: "Java Backend Developer",
      company: "BankCo",
      description: "Build Java Spring Boot REST APIs with Oracle SQL in banking systems."
    });

    expect(result.duplicate).toBe(false);
    expect(result.job.requiredSkills).toEqual(expect.arrayContaining(["Java", "Spring Boot", "REST", "Oracle SQL"]));
    expect(prisma.job.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          createdByUserId: "user-1",
          source: "Manual Paste",
          descriptionHash: expect.any(String)
        })
      })
    );
  });
});
