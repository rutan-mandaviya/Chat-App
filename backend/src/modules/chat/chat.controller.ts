import { Controller, Post, Get, Body, Request, UseGuards, Param, ParseIntPipe, UploadedFile, UseInterceptors, Delete } from '@nestjs/common';
import { ChatService } from './chat.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { ApiChatController, ApiClearChatHistory, ApiCreateRoom, ApiGetAllUsers, ApiGetMessages, ApiGetParticipants, ApiGetRooms, ApiMarkAsRead, ApiUploadChatFile } from './swagger/chat.swagger';
import { Query } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { MessageQueryDto } from './dto/get-messages-query.dto';
import { ChatGateway } from './chat.gateway';

@ApiChatController()
@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
    constructor(private chatService: ChatService,
        private chatGateway: ChatGateway,
    ) { }

    @Post('rooms')
    @ApiCreateRoom()
    async createRoom(
        @Request() req,
        @Body() dto: CreateRoomDto,
    ) {
        const userId = req.user?.id;
        return this.chatService.createOrFindRoom(userId, dto.otherUserId);
    }

    @Get('rooms')
    @ApiGetRooms()
    async getRooms(@Request() req) {
        const userId = req.user?.id;
        return this.chatService.getUserRooms(userId);
    }


    @Get('rooms/:roomId/messages')
    @ApiGetMessages()
    async getMessages(
        @Request() req,
        @Param('roomId') roomId: number,
        @Query() query: MessageQueryDto,
    ) {
        const userId = req.user?.id;
        return this.chatService.getRoomMessages(Number(roomId), userId, query.limit, query.offset);
    }

    @Get('users')
    @ApiGetAllUsers()
    async getAllUsers(@Request() req) {
        const userId = req.user?.id;
        return this.chatService.getAllUsers(userId);
    }
    @Get('rooms/:roomId/participants')
    @ApiGetParticipants()
    async getParticipants(@Param('roomId', ParseIntPipe) roomId: number) {
        return this.chatService.getRoomParticipants(roomId);
    }

    @Post('rooms/:roomId/read')
    @ApiMarkAsRead()
    async markRead(
        @Param('roomId', ParseIntPipe) roomId: number,
        @Request() req
    ) {
        const userId = req.user.id;
        return this.chatService.markMessagesAsRead(roomId, userId);
    }
    @Post('rooms/:roomId/upload')
    @ApiUploadChatFile()
    @UseInterceptors(FileInterceptor('file'))
    async uploadFile(
        @Request() req,
        @Param('roomId', ParseIntPipe) roomId: number,
        @UploadedFile() file: Express.Multer.File,
        @Body('caption') caption?: string,
    ) {
        const userId = req.user.id;

        // Upload and save to DB
        const message = await this.chatService.uploadAndSendFile(
            userId,
            roomId,
            file,
            caption,
        );
        if (!message) {
            throw new Error('File upload failed');
        }

        // ✅ Broadcast to ALL participants (including sender)
        const participants = await this.chatService.getRoomParticipants(roomId);

        const messageData = {
            id: message.id,
            roomId: message.roomId,
            senderId: message.senderId,
            content: message.content,
            type: message.type,
            fileUrl: message.fileUrl,
            fileName: message.fileName,
            fileSize: message.fileSize,
            status: 'sent',
            createdAt: message.createdAt,
            readAt: null,
            sender: message.sender,
            reactions: message.reactions || [],
        };

        // Broadcast to everyone (including uploader)
        participants.forEach(participant => {
            this.chatGateway.server
                .to(`user_${participant.userId}`)
                .emit('message-notification', {
                    roomId,
                    message: messageData,
                });
        });

        return message;
    }
    @Delete('rooms/:roomId/clear')
    @ApiClearChatHistory()
    async clearChat(
        @Request() req,
        @Param('roomId', ParseIntPipe) roomId: number,
    ) {
        const userId = req.user.id;
        return this.chatService.clearChatHistory(roomId, userId);
    }
}


