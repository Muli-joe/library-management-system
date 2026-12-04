import { IsDateString, IsIn, IsString, MinLength } from 'class-validator';

export class CreateBookingDto {
  @IsString()
  @MinLength(2)
  @IsIn(['Reading Room', 'Study Room A', 'Study Room B', 'Group Study Hall'])
  space!: string;

  @IsDateString()
  startTime!: string;

  @IsDateString()
  endTime!: string;
}
