import { IsOptional, IsString, Length } from "class-validator";

export class LogoutDto {
  @IsOptional()
  @IsString()
  @Length(20)
  refreshToken?: string;
}
