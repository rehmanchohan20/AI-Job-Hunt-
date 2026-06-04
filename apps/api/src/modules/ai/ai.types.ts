export type ParsedResume = {
  name: string | null;
  email: string | null;
  phone: string | null;
  linkedin: string | null;
  github: string | null;
  portfolio: string | null;
  summary: string | null;
  skills: string[];
  experience: string[];
  projects: string[];
  education: string[];
  certifications: string[];
  tools: string[];
  domains: string[];
};

export type JobMatchAiResult = {
  matchScore: number;
  fitCategory: string;
  matchedSkills: string[];
  missingSkills: string[];
  domainMatch: string;
  experienceMatch: string;
  locationMatch: string;
  visaRelocationMatch: string;
  recommendation: string;
  reason: string;
  riskFlags: string[];
  suggestedResumeChanges: string[];
};

export type TailoredResumeAiResult = {
  professionalSummary: string;
  skills: string[];
  experience: string[];
  projects: string[];
  education: string[];
  atsKeywords: string[];
  atsScore: number;
  differenceReport: string[];
  missingKeywords: string[];
};

export type CoverLetterAiResult = {
  coverLetter: string;
};

export interface AiProvider {
  parseResume(resumeText: string): Promise<ParsedResume>;
  matchJob(resumeText: string, jobDescription: string): Promise<JobMatchAiResult>;
  tailorResume(resumeText: string, jobDescription: string): Promise<TailoredResumeAiResult>;
  generateCoverLetter(input: {
    resumeText: string;
    company: string;
    jobTitle: string;
    jobDescription: string;
  }): Promise<CoverLetterAiResult>;
}

export const AI_PROVIDER = Symbol("AI_PROVIDER");
