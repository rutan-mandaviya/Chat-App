import {
    Table,
    Column,
    Model,
    DataType,
    ForeignKey,
    BelongsTo,
    CreatedAt,
} from 'sequelize-typescript';
import { Message } from './message.model';
import { User } from './user.model';

@Table({ tableName: 'reactions', timestamps: true, updatedAt: false })
export class Reaction extends Model {
    @Column({ type: DataType.INTEGER, primaryKey: true, autoIncrement: true })
    declare id: number;

    @ForeignKey(() => Message)
    @Column({ type: DataType.INTEGER, allowNull: false })
    declare messageId: number;

    @ForeignKey(() => User)
    @Column({ type: DataType.INTEGER, allowNull: false })
    declare userId: number;

    @Column({ type: DataType.STRING(10), allowNull: false })
    declare emoji: string; // '👍', '❤️', '😂', etc.

    @CreatedAt
    declare createdAt: Date;

    @BelongsTo(() => Message)
    declare message: Message;

    @BelongsTo(() => User)
    declare user: User;
}