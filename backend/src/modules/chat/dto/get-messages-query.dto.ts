import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class MessageQueryDto {
    @ApiPropertyOptional({ example: 50, description: 'Number of messages to fetch' })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    @Max(101)
    limit?: number = 50;

    @ApiPropertyOptional({ example: 0, description: 'Number of messages to skip' })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    offset?: number = 0;
}