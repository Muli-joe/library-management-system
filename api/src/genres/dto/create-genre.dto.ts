import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateGenreDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  // Optional: generated from the name when omitted
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  slug?: string;
}
