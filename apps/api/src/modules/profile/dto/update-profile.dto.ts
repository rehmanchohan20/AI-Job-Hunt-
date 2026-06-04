import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  Min
} from "class-validator";

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @Length(2, 120)
  fullName?: string;

  @IsOptional()
  @IsString()
  @Length(6, 40)
  phone?: string;

  @IsOptional()
  @IsUrl({ require_protocol: true })
  linkedinUrl?: string;

  @IsOptional()
  @IsUrl({ require_protocol: true })
  githubUrl?: string;

  @IsOptional()
  @IsUrl({ require_protocol: true })
  portfolioUrl?: string;

  @IsOptional()
  @IsString()
  @Length(2, 120)
  currentLocation?: string;

  @IsOptional()
  @IsString()
  @Length(2, 120)
  currentRole?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  yearsOfExperience?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  targetRoles?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  targetLocations?: string[];

  @IsOptional()
  @IsString()
  expectedSalary?: string;

  @IsOptional()
  @IsString()
  currentSalary?: string;

  @IsOptional()
  @IsString()
  noticePeriod?: string;

  @IsOptional()
  @IsString()
  visaStatus?: string;

  @IsOptional()
  @IsBoolean()
  requiresSponsorship?: boolean;

  @IsOptional()
  @IsBoolean()
  willingToRelocate?: boolean;

  @IsOptional()
  @IsObject()
  workAuthorization?: Record<string, unknown>;

  @IsOptional()
  @IsString()
  defaultCoverLetterTone?: string;

  @IsOptional()
  @IsObject()
  applicationAnswersJson?: Record<string, unknown>;
}
