import { SafeLocalAiProvider } from "./safe-local.provider";

describe("SafeLocalAiProvider", () => {
  const provider = new SafeLocalAiProvider();

  it("matches only skills supported by the resume text", async () => {
    const result = await provider.matchJob(
      "Muhammad Rehman\nJava backend developer with Spring Boot, REST APIs, SOAP, and Oracle SQL experience.",
      "Hiring a Java Backend Developer with Spring Boot, REST APIs, Oracle SQL, Kafka, and Docker."
    );

    expect(result.recommendation).toBe("SAVE");
    expect(result.matchedSkills).toEqual(expect.arrayContaining(["Java", "Spring Boot", "REST APIs", "Oracle SQL"]));
    expect(result.missingSkills).toEqual(expect.arrayContaining(["Kafka", "Docker"]));
  });

  it("does not add unsupported job keywords into tailored skills", async () => {
    const result = await provider.tailorResume(
      "Java developer with Spring Boot and REST APIs.",
      "Needs Java, Spring Boot, Kafka, and AWS."
    );

    expect(result.skills).toEqual(expect.arrayContaining(["Java", "Spring Boot"]));
    expect(result.skills).not.toContain("Kafka");
    expect(result.missingKeywords).toContain("Kafka");
  });
});
