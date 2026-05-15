import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  CreatedAt,
  HasMany,
} from 'sequelize-typescript';
import { User } from './user.model';
import { Room } from './room.model';
import { Reaction } from './reaction.model';

@Table({ tableName: 'messages' })
export class Message extends Model {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  declare id: number;

  @ForeignKey(() => Room)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare roomId: number;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare senderId: number;

  @Column({ type: DataType.TEXT, allowNull: false })
  declare content: string;

  @Column({
    type: DataType.ENUM('text', 'image', 'file'),
    defaultValue: 'text',
  })
  declare type: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare fileUrl: string; // Cloudinary URL

  @Column({ type: DataType.STRING, allowNull: true })
  declare fileName: string; // Original filename

  @Column({ type: DataType.INTEGER, allowNull: true })
  declare fileSize: number;

  @Column({
    type: DataType.ENUM('sent', 'read'),
    defaultValue: 'sent',
  })
  declare status: string;

  @Column({ type: DataType.DATE, allowNull: true })
  declare readAt: Date;

  @CreatedAt
  declare createdAt: Date;

  // Relations
  @BelongsTo(() => Room)
  declare room: Room;

  @BelongsTo(() => User, 'senderId')
  declare sender: User;

  @HasMany(() => Reaction)
  declare reactions: Reaction[];
}