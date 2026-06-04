export const DEFAULT_SEARCH_SCHEDULE = "0 9,20 * * *";
export const MAX_RESUME_UPLOAD_BYTES = 5 * 1024 * 1024;
export const SUPPORTED_RESUME_MIME_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain"
];

export const DEFAULT_TARGET_ROLES = [
  "Java Developer",
  "Java Backend Developer",
  "Spring Boot Developer",
  "Backend Engineer Java",
  "Associate Software Engineer Java",
  "Junior Java Developer",
  "Application Support Engineer Java",
  "Production Support Engineer Java",
  "Banking Java Developer",
  "FinTech Java Developer",
  "API Integration Developer"
] as const;

export const DEFAULT_TARGET_LOCATIONS = [
  "Pakistan",
  "UAE",
  "Saudi Arabia",
  "Qatar",
  "Bahrain",
  "Oman",
  "Kuwait",
  "UK",
  "Germany",
  "Netherlands",
  "Ireland",
  "Poland",
  "Canada",
  "Australia",
  "Remote",
  "Worldwide Remote"
] as const;

export const HIGH_PRIORITY_SKILLS = [
  "Java",
  "Spring Boot",
  "REST APIs",
  "SOAP",
  "Oracle SQL",
  "MySQL",
  "Banking",
  "FinTech",
  "Enterprise Systems",
  "Production Support",
  "Workflow Systems"
] as const;
