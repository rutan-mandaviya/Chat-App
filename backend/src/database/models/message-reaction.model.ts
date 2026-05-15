// src/database/models/message-reaction.model.ts
import {
    Column,
    Model,
    Table,
    DataType,
    ForeignKey,
    BelongsTo,
} from 'sequelize-typescript';
import { User } from './user.model';
import { Message } from './message.model';

@Table({ tableName: 'message_reactions', timestamps: true })
export class MessageReaction extends Model {
    @Column({
        type: DataType.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    })
    declare id: number;

    @ForeignKey(() => Message)
    @Column({ type: DataType.INTEGER, allowNull: false })
    declare messageId: number;

    @ForeignKey(() => User)
    @Column({ type: DataType.INTEGER, allowNull: false })
    declare userId: number;

    @Column({ type: DataType.STRING(10), allowNull: false })
    declare emoji: string; // Store emoji: 👍, ❤️, 😂, etc.

    // Relations
    @BelongsTo(() => User)
    declare user: User;

    @BelongsTo(() => Message)
    declare message: Message;
}