import { ApiProperty } from '@nestjs/swagger';
import { IsNumber } from 'class-validator';

export class CreateRoomDto {
    @ApiProperty({
        description: 'ID of the other user to chat with',
        example: 2,
    })
    @IsNumber()
    otherUserId!: number;
}