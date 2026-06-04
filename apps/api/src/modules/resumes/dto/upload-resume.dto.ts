import { IsOptional, IsString, Length } from "class-validator";

export class UploadResumeDto {
  @IsOptional()
  @IsString()
  @Length(2, 80)
  versionName?: string;
}
