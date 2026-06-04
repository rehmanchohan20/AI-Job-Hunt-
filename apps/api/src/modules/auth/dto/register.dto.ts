import { IsEmail, IsNumber, IsOptional, IsString, IsUrl, Length, Min } from "class-validator";

export class RegisterDto {
  @IsString()
  @Length(2, 120)
  fullName!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @Length(10, 128)
  password!: string;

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
}
