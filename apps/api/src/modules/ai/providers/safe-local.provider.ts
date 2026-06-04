import { HIGH_PRIORITY_SKILLS } from "../../../config/defaults";
import {
  AiProvider,
  CoverLetterAiResult,
  JobMatchAiResult,
  ParsedResume,
  TailoredResumeAiResult
} from "../ai.types";

const knownSkills = [
  ...HIGH_PRIORITY_SKILLS,
  "PostgreSQL",
  "Hibernate",
  "JPA",
  "Microservices",
  "Docker",
  "Kafka",
  "RabbitMQ",
  "CI/CD",
  "Git",
  "Linux",
  "Tomcat",
  "Maven",
  "JWT",
  "Spring Security",
  "React",
  "Node.js"
];

export class SafeLocalAiProvider implements AiProvider {
  async parseResume(resumeText: string): Promise<ParsedResume> {
    const email = resumeText.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] ?? null;
    const phone = resumeText.match(/(?:\+?\d[\d\s().-]{7,}\d)/)?.[0] ?? null;
    const lines = this.significantLines(resumeText);
    const skills = this.extractSupportedSkills(resumeText);

    return {
      name: lines[0] ?? null,
      email,
      phone,
      linkedin: this.extractUrl(resumeText, "linkedin.com"),
      github: this.extractUrl(resumeText, "github.com"),
      portfolio: null,
      summary: lines.slice(1, 4).join(" ") || null,
      skills,
      experience: this.linesContaining(lines, ["experience", "developer", "engineer", "support", "api"]),
      projects: this.linesContaining(lines, ["project", "application", "system"]),
      education: this.linesContaining(lines, ["university", "college", "degree", "bachelor", "bs "]),
      certifications: this.linesContaining(lines, ["certification", "certified"]),
      tools: this.extractSupportedSkills(resumeText).filter((skill) =>
        ["Docker", "Kafka", "RabbitMQ", "Git", "Linux", "Tomcat", "Maven"].includes(skill)
      ),
      domains: this.extractSupportedSkills(resumeText).filter((skill) =>
        ["Banking", "FinTech", "Enterprise Systems", "Workflow Systems"].includes(skill)
      )
    };
  }

  async matchJob(resumeText: string, jobDescription: string): Promise<JobMatchAiResult> {
    const resumeSkills = this.extractSupportedSkills(resumeText);
    const jobSkills = this.extractSupportedSkills(jobDescription);
    const matchedSkills = jobSkills.filter((skill) => resumeSkills.includes(skill));
    const missingSkills = jobSkills.filter((skill) => !resumeSkills.includes(skill));
    const highPriorityMatches = matchedSkills.filter((skill) =>
      HIGH_PRIORITY_SKILLS.includes(skill as (typeof HIGH_PRIORITY_SKILLS)[number])
    ).length;
    const baseScore = jobSkills.length ? Math.round((matchedSkills.length / jobSkills.length) * 70) : 35;
    const score = Math.min(100, baseScore + Math.min(30, highPriorityMatches * 5));
    const fitCategory = this.fitCategory(score);

    return {
      matchScore: score,
      fitCategory,
      matchedSkills,
      missingSkills,
      domainMatch: matchedSkills.some((skill) => ["Banking", "FinTech", "Enterprise Systems"].includes(skill))
        ? "Relevant domain language appears in both resume and job description."
        : "No strong domain overlap detected from the available text.",
      experienceMatch: this.hasJuniorSignal(jobDescription)
        ? "The job description includes junior or early-career signals."
        : "Review experience requirements manually before applying.",
      locationMatch: "Location match requires the configured target countries and job location.",
      visaRelocationMatch: this.containsAny(jobDescription, ["visa", "relocation", "sponsor"])
        ? "Visa or relocation language appears in the job description."
        : "No clear visa or relocation signal detected.",
      recommendation: score >= 70 ? "APPLY" : score >= 50 ? "SAVE" : "IGNORE",
      reason: `Matched ${matchedSkills.length} supported skills from the job description without adding unsupported resume claims.`,
      riskFlags: missingSkills.length ? [`Missing or unsupported skills: ${missingSkills.join(", ")}`] : [],
      suggestedResumeChanges: matchedSkills.map((skill) => `Highlight existing ${skill} experience where it already appears.`)
    };
  }

  async tailorResume(resumeText: string, jobDescription: string): Promise<TailoredResumeAiResult> {
    const parsed = await this.parseResume(resumeText);
    const jobSkills = this.extractSupportedSkills(jobDescription);
    const supportedKeywords = jobSkills.filter((skill) => parsed.skills.includes(skill));
    const missingKeywords = jobSkills.filter((skill) => !parsed.skills.includes(skill));
    const experience = parsed.experience.length ? parsed.experience : this.significantLines(resumeText).slice(0, 6);

    return {
      professionalSummary:
        parsed.summary ??
        "Backend developer profile summarized from the uploaded resume. Review before using in an application.",
      skills: supportedKeywords.length ? supportedKeywords : parsed.skills,
      experience,
      projects: parsed.projects,
      education: parsed.education,
      atsKeywords: supportedKeywords,
      atsScore: jobSkills.length ? Math.round((supportedKeywords.length / jobSkills.length) * 100) : 50,
      differenceReport: [
        "Reordered supported skills to prioritize terms found in the job description.",
        "Kept resume content grounded in the uploaded master resume."
      ],
      missingKeywords
    };
  }

  async generateCoverLetter(input: {
    resumeText: string;
    company: string;
    jobTitle: string;
    jobDescription: string;
  }): Promise<CoverLetterAiResult> {
    const parsed = await this.parseResume(input.resumeText);
    const matched = this.extractSupportedSkills(input.jobDescription).filter((skill) =>
      parsed.skills.includes(skill)
    );
    const skillSentence = matched.length
      ? `My background includes relevant work with ${matched.slice(0, 5).join(", ")}.`
      : "My background aligns with backend engineering and production-focused software work described in my resume.";

    return {
      coverLetter: [
        `Dear Hiring Team,`,
        ``,
        `I am applying for the ${input.jobTitle} role at ${input.company}. ${skillSentence}`,
        `I would welcome the opportunity to discuss how my experience can support your engineering team.`,
        ``,
        `Regards,`,
        parsed.name ?? "Muhammad Rehman"
      ].join("\n")
    };
  }

  private extractSupportedSkills(text: string) {
    const lower = text.toLowerCase();
    return knownSkills.filter((skill) => lower.includes(skill.toLowerCase()));
  }

  private significantLines(text: string) {
    return text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length >= 3);
  }

  private linesContaining(lines: string[], needles: string[]) {
    return lines.filter((line) => this.containsAny(line, needles)).slice(0, 10);
  }

  private containsAny(text: string, needles: string[]) {
    const lower = text.toLowerCase();
    return needles.some((needle) => lower.includes(needle.toLowerCase()));
  }

  private extractUrl(text: string, domain: string) {
    return text.match(new RegExp(`https?://[^\\s]*${domain}[^\\s]*`, "i"))?.[0] ?? null;
  }

  private fitCategory(score: number) {
    if (score >= 85) return "EXCELLENT_MATCH";
    if (score >= 70) return "GOOD_MATCH";
    if (score >= 50) return "AVERAGE_MATCH";
    return "POOR_MATCH";
  }

  private hasJuniorSignal(text: string) {
    return this.containsAny(text, ["0-2", "0 to 2", "1-3", "1 to 3", "junior", "associate", "entry"]);
  }
}
