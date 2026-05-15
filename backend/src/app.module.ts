import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthModule } from './modules/auth/auth.module';
import { ExtensionsModule } from './modules/extensions/extensions.module';
import { User } from './database/models/user.model';
import { Extension } from './database/models/extension.model';
import { Transaction } from './database/models/transaction.model';
import { BillingModule } from './modules/billing/billing.module';
import { Message } from './database/models/message.model';
import { Room } from './database/models/room.model';
import { Participant } from './database/models/participant.model';

import { ChatModule } from './modules/chat/chat.module';
import { MessageReaction } from './database/models/message-reaction.model';
import { Reaction } from './database/models/reaction.model';
import { ClearedChat } from './database/models/cleared-chat.model';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    SequelizeModule.forRoot({
      dialect: 'mysql',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      models: [
        User,
        Extension,
        Transaction,
        Room,
        Participant,
        Message,
        MessageReaction,
        Reaction,
        ClearedChat

      ],
      autoLoadModels: true,
      synchronize: true,
      logging: console.log, // Enable logging for debugging
    }),

    AuthModule,
    ExtensionsModule,
    BillingModule,
    ChatModule,
  ],
})
export class AppModule { }
