// chat.decorator.ts
import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiBearerAuth, ApiTags, ApiParam, ApiConsumes, ApiBody } from '@nestjs/swagger';

export function ApiChatController() {
    return applyDecorators(
        ApiTags('Chat'),
        ApiBearerAuth('JWT-auth'),
    );
}

export function ApiCreateRoom() {
    return applyDecorators(
        ApiOperation({ summary: 'Create or find DM room' }),
        ApiResponse({ status: 201, description: 'Room created/found' }),
        ApiResponse({ status: 401, description: 'Unauthorized' }),
    );
}

export function ApiGetRooms() {
    return applyDecorators(
        ApiOperation({ summary: 'Get all user rooms' }),
        ApiResponse({ status: 200, description: 'List of rooms returned successfully.' }),
    );
}

export function ApiGetMessages() {
    return applyDecorators(
        ApiOperation({ summary: 'Get room messages' }),
        ApiResponse({ status: 200, description: 'Messages retrieved successfully' }),
    );
}
export function ApiGetAllUsers() {
    return applyDecorators(
        ApiOperation({ summary: 'Get all users except the current logged-in user' }),
        ApiResponse({
            status: 200,
            description: 'List of users retrieved successfully.',
            schema: {
                example: [
                    { id: 1, email: 'user@test.com', isOnline: true, lastSeen: '2026-05-11T10:00:00Z', role: 'user' }
                ]
            }
        }),
        ApiResponse({ status: 401, description: 'Unauthorized' }),
    );
}
export function ApiMarkAsRead() {
    return applyDecorators(
        ApiOperation({ summary: 'Mark all unread messages in a room as read' }),
        ApiParam({ name: 'roomId', description: 'ID of the room' }),
        ApiResponse({ status: 200, description: 'Returns array of message IDs that were marked as read' }),
    );
}

export function ApiGetParticipants() {
    return applyDecorators(
        ApiOperation({ summary: 'Get all participants of a room' }),
        ApiResponse({ status: 200, description: 'List of participants with user details' }),
    );
}

export function ApiUploadChatFile() {
    return applyDecorators(
        ApiOperation({ summary: 'Upload file or image in a specific chat room' }),
        ApiConsumes('multipart/form-data'),
        ApiParam({ name: 'roomId', description: 'The ID of the chat room', type: 'number' }),
        ApiBody({
            schema: {
                type: 'object',
                properties: {
                    file: {
                        type: 'string',
                        format: 'binary',
                        description: 'The file to upload (Image/PDF/etc.)',
                    },
                    caption: {
                        type: 'string',
                        description: 'Optional text message with the file',
                    },
                },
            },
        }),
        ApiResponse({ status: 201, description: 'File uploaded and message sent successfully.' }),
        ApiResponse({ status: 400, description: 'Invalid file format or room ID.' }),
    );
}
export function ApiClearChatHistory() {
    return applyDecorators(
        ApiOperation({ summary: 'Clear all message history for a specific room' }),
        ApiParam({
            name: 'roomId',
            description: 'The ID of the room whose history needs to be cleared',
            type: 'number'
        }),
        ApiResponse({ status: 200, description: 'Chat history cleared successfully.' }),
        ApiResponse({ status: 403, description: 'You are not a participant of this room.' }),
        ApiResponse({ status: 404, description: 'Room not found.' }),
    );
}