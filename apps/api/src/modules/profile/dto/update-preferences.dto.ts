import { IsArray, IsBoolean, IsObject, IsOptional, IsString } from "class-validator";

export class UpdatePreferencesDto {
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
  defaultCoverLetterTone?: string;

  @IsOptional()
  @IsBoolean()
  willingToRelocate?: boolean;

  @IsOptional()
  @IsBoolean()
  requiresSponsorship?: boolean;

  @IsOptional()
  @IsObject()
  workAuthorization?: Record<string, unknown>;
}
