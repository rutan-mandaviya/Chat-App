import {
  Column,
  Model,
  Table,
  DataType,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { User } from './user.model';

@Table({ tableName: 'transactions', timestamps: true })
export class Transaction extends Model {
  @Column({ type: DataType.STRING })
  declare description: string;

  @Column({ type: DataType.DECIMAL(10, 2) })
  declare amount: number;

  @Column({ type: DataType.ENUM('credit', 'debit') })
  declare type: string;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER })
  declare userId: number;

  @BelongsTo(() => User)
  declare user: User;
}
