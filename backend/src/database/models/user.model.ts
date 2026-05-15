// src/database/models/user.model.ts
import {
  Column,
  Model,
  Table,
  DataType,
  HasMany,
  BelongsToMany
} from 'sequelize-typescript';
import { Extension } from './extension.model';
import { Room } from './room.model';
import { Participant } from './participant.model';

@Table({ tableName: 'users', timestamps: true })
export class User extends Model {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare id: number;
  @Column({ type: DataType.STRING, allowNull: true })
  declare name: string;

  @Column({ type: DataType.STRING(200), allowNull: true })
  declare bio: string;

  @Column({ type: DataType.STRING, unique: true })
  declare email: string;

  @Column({ type: DataType.STRING })
  declare passwordHash: string;

  @Column({ type: DataType.DECIMAL(10, 2), defaultValue: 0.0 })
  declare balance: number;

  @Column({ type: DataType.ENUM('admin', 'agent', 'customer'), defaultValue: 'customer' })
  declare role: string;

  // ✅ Real-time chat fields
  @Column({ type: DataType.BOOLEAN, defaultValue: false })
  declare isOnline: boolean;

  @Column({ type: DataType.DATE, allowNull: true })
  declare lastSeen: Date;

  @Column({ type: DataType.STRING, allowNull: true })
  declare avatar: string;


  // 🆕 NEW: Socket connection tracking
  @Column({ type: DataType.STRING, allowNull: true })
  declare socketId: string;

  // Relations
  @HasMany(() => Extension)
  declare extensions: Extension[];

  @BelongsToMany(() => Room, () => Participant)
  declare rooms: Room[];
}