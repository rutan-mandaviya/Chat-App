import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { Room } from 'src/database/models/room.model';
import { Participant } from 'src/database/models/participant.model';
import { Message } from 'src/database/models/message.model';
import { ChatGateway } from './chat.gateway';
import { User } from 'src/database/models/user.model';
import { Reaction } from 'src/database/models/reaction.model';
import { MulterModule } from '@nestjs/platform-express';
import { UploadModule } from '../upload/upload.module';
import { ClearedChat } from 'src/database/models/cleared-chat.model';


@Module({
  imports: [
    SequelizeModule.forFeature([Room, Participant, Message, User, Reaction,ClearedChat]),
    MulterModule.register({
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB
      },
    }),
    UploadModule,
  ],
  controllers: [ChatController],
  providers: [ChatService, ChatGateway],
  exports: [ChatService],
})
export class ChatModule { }