import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    ConnectedSocket,
    MessageBody,
    OnGatewayConnection,
    OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { User } from 'src/database/models/user.model';

@WebSocketGateway({
    cors: { origin: '*' },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    private logger = new Logger('ChatGateway');

    private userSockets = new Map<number, string>();


    constructor(private chatService: ChatService,
        @InjectModel(User) private userModel: typeof User,) { }

    async handleConnection(client: Socket) {
        try {
            const token = client.handshake.auth?.token;

            if (!token) {
                client.disconnect();
                return;
            }

            const userId = this.extractUserIdFromToken(token);

            if (userId) {
                this.userSockets.set(userId, client.id);
                client.data.userId = userId;

                // ✅ NEW: Join user's personal channel ONLY
                client.join(`user_${userId}`);
                this.logger.log(`User ${userId} joined personal channel: user_${userId}`);

                // Update user as online
                await this.userModel.update(
                    { isOnline: true, lastSeen: null },
                    { where: { id: userId } }
                );

                // Broadcast to all clients
                this.server.emit('user-online', { userId, isOnline: true });

                this.logger.log(`User ${userId} connected: ${client.id}`);
            }
        } catch (error) {
            this.logger.error('Connection error:', error);
            client.disconnect();
        }
    }

    async handleDisconnect(client: Socket) {
        try {
            const userId = client.data.userId;

            if (userId) {
                this.userSockets.delete(userId);

                // Update user as offline
                await this.userModel.update(
                    { isOnline: false, lastSeen: new Date() },
                    { where: { id: userId } }
                );

                // Broadcast to all clients
                this.server.emit('user-offline', { userId, isOnline: false, lastSeen: new Date() });

                this.logger.log(`User ${userId} disconnected`);
            }
        } catch (error) {
            this.logger.error('Disconnect error:', error);
        }
    }

    private extractUserIdFromToken(token: string): number | null {
        try {
            // Decode JWT token (install @nestjs/jwt if needed)
            const jwt = require('jsonwebtoken');
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            return decoded.sub || null;
        } catch (error) {
            this.logger.error('Token verification failed:', error);
            return null;
        }
    }



    @SubscribeMessage('typing-start')
    handleTypingStart(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { roomId: number; userId: number },
    ) {
        const { roomId, userId } = data;

        // ✅ NEW: Get participants and send to their user channels
        this.chatService.getRoomParticipants(roomId).then(participants => {
            participants.forEach(p => {
                if (p.userId !== userId) {
                    this.server.to(`user_${p.userId}`).emit('user-typing', {
                        roomId,
                        userId,
                        isTyping: true,
                    });
                }
            });
        });

        this.logger.log(`User ${userId} started typing in room ${roomId}`);
    }

    @SubscribeMessage('typing-stop')
    handleTypingStop(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { roomId: number; userId: number },
    ) {
        const { roomId, userId } = data;

        // ✅ NEW: Get participants and send to their user channels
        this.chatService.getRoomParticipants(roomId).then(participants => {
            participants.forEach(p => {
                if (p.userId !== userId) {
                    this.server.to(`user_${p.userId}`).emit('user-typing', {
                        roomId,
                        userId,
                        isTyping: false,
                    });
                }
            });
        });

        this.logger.log(`User ${userId} stopped typing in room ${roomId}`);
    }
    @SubscribeMessage('message-send')
    async handleMessage(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: {
            roomId: number;
            content: string;
            userId: number;
            tempId?: string;
            type?: string;
            fileUrl?: string;
            fileName?: string;
            fileSize?: number;
        },
    ) {
        try {
            const {
                roomId,
                content,
                userId,
                tempId,
                type = 'text',
                fileUrl,
                fileName,
                fileSize,
            } = data;

            // Save message
            const message = await this.chatService.createMessage(
                userId,
                roomId,
                content,
                type,
                fileUrl,
                fileName,
                fileSize,
            );
            if (!message) {
                throw new Error('Message creation failed');
            }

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
                tempId,
                sender: message.sender,
                reactions: message.reactions || [],
            };

            // Send to participants
            const participants = await this.chatService.getRoomParticipants(roomId);

            participants.forEach(participant => {
                if (participant.userId !== userId) {
                    this.server.to(`user_${participant.userId}`).emit('message-notification', {
                        roomId,
                        message: messageData,
                    });
                }
            });

            client.emit('message-sent-ack', { message: messageData });

            this.logger.log(`Message sent in room ${roomId}`);
        } catch (error) {
            this.logger.error('Send error:', error);
        }
    }

    @SubscribeMessage('mark-read')
    async handleMarkRead(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { roomId: number; userId: number },
    ) {
        try {
            const { roomId, userId } = data;

            const messageIds = await this.chatService.markMessagesAsRead(roomId, userId);

            if (messageIds.length > 0) {
                // ✅ NEW: Get participants and notify via user channels
                const participants = await this.chatService.getRoomParticipants(roomId);

                participants.forEach(p => {
                    if (p.userId !== userId) {
                        this.server.to(`user_${p.userId}`).emit('messages-read', {
                            roomId,
                            messageIds,
                        });
                    }
                });

                this.logger.log(`${messageIds.length} messages marked as read in room ${roomId}`);
            }
        } catch (error) {
            this.logger.error('Mark read error:', error);
        }
    }
    @SubscribeMessage('add-reaction')
    async handleAddReaction(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: {
            messageId: number;
            roomId: number;
            userId: number;
            emoji: string;
        },
    ) {
        try {
            const { messageId, roomId, userId, emoji } = data;

            const result = await this.chatService.toggleReaction(messageId, userId, emoji);

            // Get all reactions for this message
            const reactions = await this.chatService.getMessageReactions(messageId);

            // Group by emoji
            const reactionsSummary = this.groupReactions(reactions);

            // Get participants
            const participants = await this.chatService.getRoomParticipants(roomId);

            // Broadcast to all participants
            participants.forEach(p => {
                this.server.to(`user_${p.userId}`).emit('reaction-updated', {
                    messageId,
                    roomId,
                    reactions: reactionsSummary,
                });
            });

            this.logger.log(`Reaction ${result.action} on message ${messageId} by user ${userId}`);
        } catch (error) {
            this.logger.error('Reaction error:', error);
        }
    }

    // Helper: Group reactions by emoji
    private groupReactions(reactions: any[]) {
        const grouped = reactions.reduce((acc, r) => {
            if (!acc[r.emoji]) {
                acc[r.emoji] = {
                    emoji: r.emoji,
                    count: 0,
                    users: [],
                };
            }
            acc[r.emoji].count++;
            acc[r.emoji].users.push({
                id: r.userId,
                email: r.user.email,
            });
            return acc;
        }, {});

        return Object.values(grouped);
    }
}