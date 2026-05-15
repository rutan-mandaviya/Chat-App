// src/modules/chat/dto/join-room.dto.ts
import { IsInt } from 'class-validator';

export class JoinRoomDto {
  @IsInt()
  roomId: number;
}