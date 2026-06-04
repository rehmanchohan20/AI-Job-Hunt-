import { IsDateString, IsEmail, IsIn, IsOptional, IsString, IsUrl, Length } from "class-validator";

const remoteTypes = ["REMOTE", "HYBRID", "ONSITE", "UNKNOWN"] as const;
const jobTypes = ["FULL_TIME", "CONTRACT", "INTERNSHIP", "PART_TIME", "UNKNOWN"] as const;

export class CreateManualJobDto {
  @IsString()
  @Length(2, 180)
  title!: string;

  @IsString()
  @Length(2, 180)
  company!: string;

  @IsString()
  @Length(40)
  description!: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  country?: string;

  @IsOptional()
  @IsIn(remoteTypes)
  remoteType?: string;

  @IsOptional()
  @IsIn(jobTypes)
  jobType?: string;

  @IsOptional()
  @IsString()
  seniority?: string;

  @IsOptional()
  @IsString()
  experienceRequired?: string;

  @IsOptional()
  @IsDateString()
  postedDate?: string;

  @IsOptional()
  @IsString()
  source?: string;

  @IsOptional()
  @IsUrl({ require_protocol: true })
  sourceUrl?: string;

  @IsOptional()
  @IsUrl({ require_protocol: true })
  applicationUrl?: string;

  @IsOptional()
  @IsUrl({ require_protocol: true })
  companyUrl?: string;

  @IsOptional()
  @IsString({ each: true })
  requiredSkills?: string[];

  @IsOptional()
  @IsString({ each: true })
  preferredSkills?: string[];

  @IsOptional()
  @IsString()
  salary?: string;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsString()
  visaSponsorship?: string;

  @IsOptional()
  @IsString()
  relocation?: string;

  @IsOptional()
  @IsEmail()
  hrEmail?: string;
}
