import {
  Column,
  Model,
  Table,
  DataType,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { User } from './user.model';

@Table({ tableName: 'extensions', timestamps: true })
export class Extension extends Model {
  @Column({ type: DataType.STRING, unique: true })
  declare extNumber: string;

  @Column({ type: DataType.STRING })
  declare sipUser: string;

  @Column({ type: DataType.STRING })
  declare sipPass: string;

  @Column({
    type: DataType.ENUM('online', 'offline', 'busy'),
    defaultValue: 'offline',
  })
  declare status: string;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER })
  declare userId: number;

  @BelongsTo(() => User)
  declare owner: User;
}
