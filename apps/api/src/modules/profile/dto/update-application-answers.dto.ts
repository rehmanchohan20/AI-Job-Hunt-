import { IsObject } from "class-validator";

export class UpdateApplicationAnswersDto {
  @IsObject()
  applicationAnswersJson!: Record<string, unknown>;
}
