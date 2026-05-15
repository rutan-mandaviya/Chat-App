import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsEnum, IsOptional } from 'class-validator';

export class SendMessageDto {
    @ApiProperty({ description: 'Room ID', example: 1 })
    @IsNumber()
    roomId!: number;

    @ApiProperty({ description: 'Message content', example: 'Hello!' })
    @IsString()
    content!: string;

    @ApiProperty({ description: 'Message type', enum: ['text', 'image', 'file'], default: 'text' })
    @IsEnum(['text', 'image', 'file'])
    @IsOptional()
    type?: string;
}