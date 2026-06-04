import { ConfigService } from "@nestjs/config";
import OpenAI from "openai";
import {
  AiProvider,
  CoverLetterAiResult,
  JobMatchAiResult,
  ParsedResume,
  TailoredResumeAiResult
} from "../ai.types";
import {
  coverLetterPrompt,
  jobMatchingPrompt,
  resumeParsingPrompt,
  resumeTailoringPrompt
} from "../prompts";

export class OpenAiProvider implements AiProvider {
  private readonly client: OpenAI;
  private readonly model: string;

  constructor(config: ConfigService) {
    this.client = new OpenAI({ apiKey: config.getOrThrow<string>("OPENAI_API_KEY") });
    this.model = config.get<string>("OPENAI_MODEL", "gpt-4o-mini");
  }

  parseResume(resumeText: string) {
    return this.completeJson<ParsedResume>(resumeParsingPrompt(resumeText));
  }

  matchJob(resumeText: string, jobDescription: string) {
    return this.completeJson<JobMatchAiResult>(jobMatchingPrompt(resumeText, jobDescription));
  }

  tailorResume(resumeText: string, jobDescription: string) {
    return this.completeJson<TailoredResumeAiResult>(resumeTailoringPrompt(resumeText, jobDescription));
  }

  generateCoverLetter(input: {
    resumeText: string;
    company: string;
    jobTitle: string;
    jobDescription: string;
  }) {
    return this.completeJson<CoverLetterAiResult>(coverLetterPrompt(input));
  }

  private async completeJson<T>(prompt: string): Promise<T> {
    const response = await this.client.chat.completions.create({
      model: this.model,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You return strict JSON only. You must never fabricate candidate facts, experience, skills, certifications, companies, dates, salary, visa status, or achievements."
        },
        { role: "user", content: prompt }
      ]
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("OpenAI returned an empty response.");
    }
    return JSON.parse(content) as T;
  }
}
