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

@Table({ tableName: 'participants' })
export class Participant extends Model {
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
  declare userId: number;

  @CreatedAt
  declare createdAt: Date;

  // Relations
  @BelongsTo(() => Room)
  declare room: Room;

  @BelongsTo(() => User)
  declare user: User;
}