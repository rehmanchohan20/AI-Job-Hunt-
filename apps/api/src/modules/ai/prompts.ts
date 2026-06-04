export const resumeParsingPrompt = (resumeText: string) => `
You are an expert resume parser.

Extract structured information from the following resume text.

Return only valid JSON.

Fields:
- name
- email
- phone
- linkedin
- github
- portfolio
- summary
- skills
- experience
- projects
- education
- certifications
- tools
- domains

Do not invent missing fields. Use null or empty array if not found.

Resume Text:
${resumeText}
`;

export const jobMatchingPrompt = (resumeText: string, jobDescription: string) => `
You are an expert technical recruiter and ATS evaluator.

Compare the candidate resume with the job description.

Candidate Resume:
${resumeText}

Job Description:
${jobDescription}

Candidate Target:
- Java Backend Developer
- Spring Boot
- REST APIs
- SOAP
- Oracle SQL
- Banking
- FinTech
- Enterprise Systems
- Production Support
- 1-3 years experience

Return only valid JSON with:
{
  "matchScore": number,
  "fitCategory": "Excellent Match | Good Match | Average Match | Poor Match",
  "matchedSkills": [],
  "missingSkills": [],
  "domainMatch": "",
  "experienceMatch": "",
  "locationMatch": "",
  "visaRelocationMatch": "",
  "recommendation": "Apply | Save | Ignore",
  "reason": "",
  "riskFlags": [],
  "suggestedResumeChanges": []
}

Do not exaggerate. Do not invent experience.
`;

export const resumeTailoringPrompt = (resumeText: string, jobDescription: string) => `
You are an expert ATS resume writer.

Tailor the candidate resume for the job description.

Rules:
- Do not add fake experience.
- Do not add fake skills.
- Do not add fake certifications.
- Do not invent companies.
- Do not change dates.
- Improve wording only based on real resume content.
- Add ATS keywords only if supported by actual experience.
- Keep resume professional and concise.
- Emphasize Java, Spring Boot, REST APIs, SOAP, Oracle SQL, Banking, FinTech, Enterprise Systems, and Production Support where relevant.

Original Resume:
${resumeText}

Job Description:
${jobDescription}

Return:
{
  "professionalSummary": "",
  "skills": [],
  "experience": [],
  "projects": [],
  "education": [],
  "atsKeywords": [],
  "atsScore": number,
  "differenceReport": [],
  "missingKeywords": []
}
`;

export const coverLetterPrompt = (input: {
  resumeText: string;
  company: string;
  jobTitle: string;
  jobDescription: string;
}) => `
You are a professional cover letter writer.

Write a concise, natural, professional cover letter for this job.

Candidate Resume:
${input.resumeText}

Job:
- Company: ${input.company}
- Title: ${input.jobTitle}
- Description: ${input.jobDescription}

Rules:
- Do not lie.
- Do not exaggerate.
- Mention relevant Java/Spring Boot/backend experience.
- Mention banking/FinTech/enterprise experience only if relevant.
- Keep it short and suitable for job application.
- Avoid generic robotic language.

Return:
{
  "coverLetter": ""
}
`;
