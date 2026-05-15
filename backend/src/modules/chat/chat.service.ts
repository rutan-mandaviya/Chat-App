import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';

import { Op } from 'sequelize';
import { Message } from 'src/database/models/message.model';
import { Participant } from 'src/database/models/participant.model';
import { Reaction } from 'src/database/models/reaction.model';
import { Room } from 'src/database/models/room.model';
import { User } from 'src/database/models/user.model';
import { UploadService } from '../upload/upload.service';
import { ClearedChat } from 'src/database/models/cleared-chat.model';

@Injectable()
export class ChatService {
    constructor(
        @InjectModel(Room)
        private RoomModel: typeof Room,
        @InjectModel(Participant)
        private participantModel: typeof Participant,
        @InjectModel(Message)
        private messageModel: typeof Message,
        @InjectModel(User)
        private userModel: typeof User,
        @InjectModel(Reaction) private reactionModel: typeof Reaction,
        private uploadService: UploadService,
        @InjectModel(ClearedChat) private clearedChatModel: typeof ClearedChat,


    ) { }

    // Create or find DM room
    async createOrFindRoom(userId: number, otherUserId: number) {
        // Find all rooms where current user is participant
        const userRooms = await this.participantModel.findAll({
            where: { userId },
            attributes: ['roomId'],
        });

        const userRoomIds = userRooms.map(p => p.roomId);

        if (userRoomIds.length > 0) {
            // Find rooms where other user is also participant
            const sharedRooms = await this.participantModel.findAll({
                where: {
                    roomId: { [Op.in]: userRoomIds },
                    userId: otherUserId,
                },
                attributes: ['roomId'],
            });

            // Check if shared room has ONLY these 2 users
            for (const sharedRoom of sharedRooms) {
                const count = await this.participantModel.count({
                    where: { roomId: sharedRoom.roomId },
                });

                if (count === 2) {
                    return this.getRoomById(sharedRoom.roomId, userId);
                }
            }
        }

        // No existing DM found, create new
        const room = await this.RoomModel.create({ type: 'dm' });

        await this.participantModel.bulkCreate([
            { roomId: room.id, userId },
            { roomId: room.id, userId: otherUserId },
        ]);

        return this.getRoomById(room.id, userId);
    }

    // Get room with details
    async getRoomById(roomId: number, userId: number) {
        const room = await this.RoomModel.findByPk(
            roomId,
            {
                include: [
                    {
                        model: Participant,
                        include: [
                            {
                                model: User,
                                attributes: ['id', 'email', 'isOnline', 'lastSeen'],
                            },
                        ],
                    },
                ],
            },
        );

        return room;
    }

    async getUserRooms(userId: number) {
        const participants = await this.participantModel.findAll({
            where: { userId },
            include: [
                {
                    model: Room,
                    include: [
                        {
                            model: Participant,
                            include: [
                                {
                                    model: User,
                                    attributes: ['id', 'email', 'name', 'avatar', 'isOnline', 'lastSeen'],
                                },
                            ],
                        },
                    ],
                },
            ],
        });

        const rooms = participants.map((p) => p.room);

        const roomsWithUnread = await Promise.all(
            rooms.map(async (room) => {
                const unreadCount = await this.messageModel.count({
                    where: {
                        roomId: room.id,
                        senderId: { [Op.ne]: userId },
                        status: 'sent',
                    },
                });

                // NEW: Get last message
                const lastMessage = await this.messageModel.findOne({
                    where: { roomId: room.id },
                    order: [['createdAt', 'DESC']],
                    attributes: ['id', 'senderId', 'content', 'type', 'createdAt'],
                });

                return {
                    ...room.toJSON(),
                    unreadCount,
                    lastMessage: lastMessage ? lastMessage.toJSON() : null, // ADD THIS
                };
            }),
        );

        return roomsWithUnread;
    }

    async createMessage(userId: number, roomId: number, content: string, type: string = 'text', fileUrl?: string,
        fileName?: string,
        fileSize?: number,) {
        const message = await this.messageModel.create({
            roomId,
            senderId: userId,
            content,
            type,
            fileUrl,
            fileName,
            fileSize,
        });

        // Return with sender info
        return this.messageModel.findByPk(message.id, {
            include: [
                {
                    model: User,
                    as: 'sender',
                    attributes: ['id', 'email', 'name', 'avatar'],
                },
                {
                    model: Reaction,
                    include: [
                        {
                            model: User,
                            attributes: ['id', 'email', 'name'],
                        },
                    ],
                },
            ],
        });
    }

    async uploadAndSendFile(
        userId: number,
        roomId: number,
        file: Express.Multer.File,
        caption?: string,
    ) {
        // Upload to Cloudinary
        const { url, type } = await this.uploadService.uploadChatFile(file);

        // Create message
        return this.createMessage(
            userId,
            roomId,
            caption || '',
            type,
            url,
            file.originalname,
            file.size,
        );
    }


    async getAllUsers(currentUserId: number) {
        return this.userModel.findAll({
            where: {
                id: { [Op.ne]: currentUserId },
            },
            attributes: ['id', 'email', 'isOnline', 'lastSeen', 'role'],
            order: [['email', 'ASC']],
        });
    }

    // Mark all unread messages as read
    async markMessagesAsRead(roomId: number, userId: number) {
        const messages = await this.messageModel.findAll({
            where: {
                roomId,
                senderId: { [Op.ne]: userId }, // Not my messages
                status: 'sent', // Only unread ones
            },
        });

        const messageIds = messages.map(m => m.id);

        if (messageIds.length > 0) {
            await this.messageModel.update(
                { status: 'read', readAt: new Date() },
                { where: { id: { [Op.in]: messageIds } } }
            );
        }

        return messageIds;
    }
    async getRoomParticipants(roomId: number) {
        return this.participantModel.findAll({
            where: { roomId },
            include: [
                {
                    model: User,
                    attributes: ['id', 'email', 'isOnline'],
                },
            ],
        });
    }

    async toggleReaction(messageId: number, userId: number, emoji: string) {
        // Check if user already reacted to this message
        const existing = await this.reactionModel.findOne({
            where: { messageId, userId },
        });

        if (existing) {
            if (existing.emoji === emoji) {
                // Same emoji → Remove reaction
                await existing.destroy();
                return { action: 'removed', emoji: null };
            } else {
                // Different emoji → Update reaction
                existing.emoji = emoji;
                await existing.save();
                return { action: 'changed', emoji };
            }
        } else {
            // No reaction → Add new
            await this.reactionModel.create({ messageId, userId, emoji });
            return { action: 'added', emoji };
        }
    }

    // Get reactions for a message
    async getMessageReactions(messageId: number) {
        return this.reactionModel.findAll({
            where: { messageId },
            include: [
                {
                    model: User,
                    attributes: ['id', 'email'],
                },
            ],
        });
    }

    async getRoomMessages(roomId: number, userId: number, limit: number = 50, offset: number = 0) {
        // Check if user has cleared this chat
        const clearedChat = await this.clearedChatModel.findOne({
            where: { roomId, userId },
            order: [['clearedAt', 'DESC']],
        });

        // Build where clause
        const whereClause: any = { roomId };

        // If user cleared chat, only show messages after that timestamp
        if (clearedChat) {
            whereClause.createdAt = {
                [Op.gt]: clearedChat.clearedAt,
            };
        }

        return this.messageModel.findAll({
            where: whereClause,
            include: [
                {
                    model: User,
                    as: 'sender',
                    attributes: ['id', 'email', 'name', 'avatar'],
                },
                {
                    model: Reaction,
                    include: [
                        {
                            model: User,
                            attributes: ['id', 'email', 'name'],
                        },
                    ],
                },
            ],
            order: [['createdAt', 'ASC']],

        });
    }

    // NEW: Clear chat for user (soft delete - just hide)
    async clearChatHistory(roomId: number, userId: number) {
        // Find existing cleared record
        const existing = await this.clearedChatModel.findOne({
            where: { roomId, userId },
        });

        if (existing) {
            // Update timestamp
            existing.clearedAt = new Date();
            await existing.save();
        } else {
            // Create new record
            await this.clearedChatModel.create({
                roomId,
                userId,
                clearedAt: new Date(),
            });
        }

        return {
            success: true,
            message: 'Chat history cleared successfully',
        };
    }
}