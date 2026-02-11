import { IsIn, IsOptional } from 'class-validator';

export class TeamUsageQueryDto {
  @IsOptional()
  @IsIn(['current', 'previous', 'last3'])
  period?: 'current' | 'previous' | 'last3';
}
