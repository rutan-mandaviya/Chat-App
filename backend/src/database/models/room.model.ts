import {
    Table,
    Column,
    Model,
    DataType,
    HasMany,
    CreatedAt,
    UpdatedAt,
} from 'sequelize-typescript';
import { Participant } from './participant.model';
import { Message } from './message.model';

@Table({ tableName: 'Rooms' })
export class Room extends Model {
    @Column({
        type: DataType.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    })
    declare id: number;

    @Column({
        type: DataType.ENUM('dm', 'group'),
        defaultValue: 'dm',
    })
    declare type: string;

    @Column({ type: DataType.STRING, allowNull: true })
    declare name: string;

    @CreatedAt
    declare createdAt: Date;

    @UpdatedAt
    declare updatedAt: Date;

    // Relations
    @HasMany(() => Participant)
    declare participants: Participant[];

    @HasMany(() => Message)
    declare messages: Message[];
}