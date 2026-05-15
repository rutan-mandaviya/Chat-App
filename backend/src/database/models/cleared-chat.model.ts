import {
    Table,
    Column,
    Model,
    DataType,
    ForeignKey,
    BelongsTo,
    CreatedAt,
} from 'sequelize-typescript';
import { User } from './user.model';
import { Room } from './room.model';

@Table({ tableName: 'cleared_chats', timestamps: true, updatedAt: false })
export class ClearedChat extends Model {
    @Column({ type: DataType.INTEGER, primaryKey: true, autoIncrement: true })
    declare id: number;

    @ForeignKey(() => User)
    @Column({ type: DataType.INTEGER, allowNull: false })
    declare userId: number;

    @ForeignKey(() => Room)
    @Column({ type: DataType.INTEGER, allowNull: false })
    declare roomId: number;

    @Column({ type: DataType.DATE, allowNull: false })
    declare clearedAt: Date;

    @CreatedAt
    declare createdAt: Date;

    @BelongsTo(() => User)
    declare user: User;

    @BelongsTo(() => Room)
    declare room: Room;
}