import { IsString, MinLength } from 'class-validator';

export class AlunoTokenDto {
  @IsString()
  @MinLength(6)
  token: string;
}
