export const APPLICATION_APPROVAL_BUTTON_LABEL = "Approve & Apply";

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

export type DashboardSummary = {
  latestJobsFound: number;
  excellentMatches: number;
  waitingApproval: number;
  applicationsSubmitted: number;
  recruiterReplies: number;
  interviews: number;
  failedApplications: number;
  followUpsDue: number;
};
