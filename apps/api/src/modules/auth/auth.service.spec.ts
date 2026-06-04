import { JwtService } from "@nestjs/jwt";
import { AuthService } from "./auth.service";

const config = {
  get: (key: string, fallback?: string) => {
    const values: Record<string, string> = {
      JWT_ACCESS_SECRET: "test-access-secret-with-enough-length",
      JWT_REFRESH_SECRET: "test-refresh-secret-with-enough-length",
      JWT_ACCESS_EXPIRES_IN: "15m",
      JWT_REFRESH_EXPIRES_IN: "30d"
    };
    return values[key] ?? fallback;
  }
};

describe("AuthService", () => {
  it("registers a user with default approval-safe settings", async () => {
    const prisma = {
      user: {
        findUnique: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockImplementation(({ data }) =>
          Promise.resolve({
            id: "user-1",
            email: data.email,
            fullName: data.fullName,
            role: "USER",
            phone: data.phone ?? null,
            currentLocation: data.currentLocation,
            currentRole: data.currentRole,
            yearsOfExperience: data.yearsOfExperience
          })
        )
      },
      refreshToken: {
        create: jest.fn().mockResolvedValue({})
      }
    };
    const service = new AuthService(prisma as never, new JwtService(), config as never);

    const result = await service.register({
      fullName: "Muhammad Rehman",
      email: "REHMAN@example.com",
      password: "very-secure-password",
      currentLocation: "Karachi, Pakistan",
      currentRole: "Java Backend Developer",
      yearsOfExperience: 1
    });

    expect(result.accessToken).toBeTruthy();
    expect(result.refreshToken).toBeTruthy();
    expect(prisma.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          email: "rehman@example.com",
          appSettings: expect.objectContaining({
            create: expect.objectContaining({
              requireApproval: true,
              emailApplicationsEnabled: false,
              playwrightEnabled: false
            })
          })
        })
      })
    );
  });
});
