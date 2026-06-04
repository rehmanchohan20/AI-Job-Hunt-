import { Inject, Injectable } from "@nestjs/common";
import {
  AI_PROVIDER,
  AiProvider,
  CoverLetterAiResult,
  JobMatchAiResult,
  ParsedResume,
  TailoredResumeAiResult
} from "./ai.types";

@Injectable()
export class AiService {
  constructor(@Inject(AI_PROVIDER) private readonly provider: AiProvider) {}

  async parseResume(resumeText: string): Promise<ParsedResume> {
    const parsed = await this.provider.parseResume(resumeText);
    return {
      name: parsed.name ?? null,
      email: parsed.email ?? null,
      phone: parsed.phone ?? null,
      linkedin: parsed.linkedin ?? null,
      github: parsed.github ?? null,
      portfolio: parsed.portfolio ?? null,
      summary: parsed.summary ?? null,
      skills: this.array(parsed.skills),
      experience: this.array(parsed.experience),
      projects: this.array(parsed.projects),
      education: this.array(parsed.education),
      certifications: this.array(parsed.certifications),
      tools: this.array(parsed.tools),
      domains: this.array(parsed.domains)
    };
  }

  async matchJob(resumeText: string, jobDescription: string): Promise<JobMatchAiResult> {
    const result = await this.provider.matchJob(resumeText, jobDescription);
    const score = this.score(result.matchScore);

    return {
      matchScore: score,
      fitCategory: this.fitCategory(result.fitCategory, score),
      matchedSkills: this.array(result.matchedSkills),
      missingSkills: this.array(result.missingSkills),
      domainMatch: String(result.domainMatch ?? ""),
      experienceMatch: String(result.experienceMatch ?? ""),
      locationMatch: String(result.locationMatch ?? ""),
      visaRelocationMatch: String(result.visaRelocationMatch ?? ""),
      recommendation: this.recommendation(result.recommendation, score),
      reason: String(result.reason ?? "Match generated from resume and job description."),
      riskFlags: this.array(result.riskFlags),
      suggestedResumeChanges: this.array(result.suggestedResumeChanges)
    };
  }

  async tailorResume(resumeText: string, jobDescription: string): Promise<TailoredResumeAiResult> {
    const result = await this.provider.tailorResume(resumeText, jobDescription);
    return {
      professionalSummary: String(result.professionalSummary ?? ""),
      skills: this.array(result.skills),
      experience: this.array(result.experience),
      projects: this.array(result.projects),
      education: this.array(result.education),
      atsKeywords: this.array(result.atsKeywords),
      atsScore: this.score(result.atsScore),
      differenceReport: this.array(result.differenceReport),
      missingKeywords: this.array(result.missingKeywords)
    };
  }

  async generateCoverLetter(input: {
    resumeText: string;
    company: string;
    jobTitle: string;
    jobDescription: string;
  }): Promise<CoverLetterAiResult> {
    const result = await this.provider.generateCoverLetter(input);
    return { coverLetter: String(result.coverLetter ?? "") };
  }

  private array(value: unknown) {
    return Array.isArray(value) ? value.map((item) => String(item)).filter(Boolean) : [];
  }

  private score(value: unknown) {
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) return 0;
    return Math.max(0, Math.min(100, Math.round(numeric)));
  }

  private fitCategory(value: unknown, score: number) {
    const normalized = String(value ?? "").toLowerCase();
    if (normalized.includes("excellent")) return "EXCELLENT_MATCH";
    if (normalized.includes("good")) return "GOOD_MATCH";
    if (normalized.includes("average")) return "AVERAGE_MATCH";
    if (score >= 85) return "EXCELLENT_MATCH";
    if (score >= 70) return "GOOD_MATCH";
    if (score >= 50) return "AVERAGE_MATCH";
    return "POOR_MATCH";
  }

  private recommendation(value: unknown, score: number) {
    const normalized = String(value ?? "").toLowerCase();
    if (normalized.includes("apply")) return "APPLY";
    if (normalized.includes("ignore")) return "IGNORE";
    return score >= 70 ? "APPLY" : score >= 50 ? "SAVE" : "IGNORE";
  }
}
