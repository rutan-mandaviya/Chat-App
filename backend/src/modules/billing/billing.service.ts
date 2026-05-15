import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { User } from '../../database/models/user.model';
import { Transaction } from '../../database/models/transaction.model';
import { Extension } from '../../database/models/extension.model';

@Injectable()
export class BillingService {
  constructor(
    private sequelize: Sequelize,
    @InjectModel(User) private userModel: typeof User,
    @InjectModel(Transaction) private transactionModel: typeof Transaction,
    @InjectModel(Extension) private extensionModel: typeof Extension,
  ) { }

  async purchaseExtension(userId: string, extNumber: string) {
    const price = 5.0;

    const t = await this.sequelize.transaction();

    try {
      const user = await this.userModel.findByPk(userId, { transaction: t });
      if (!user) {
        throw new NotFoundException(`User with ID ${userId} not found`);
      }
      if (user.balance < price) {
        throw new BadRequestException(
          'Insufficient balance to purchase extension',
        );
      }

      user.balance = Number(user.balance) - price;
      await user.save({ transaction: t });

      await this.extensionModel.create(
        {
          extNumber,
          userId,
          status: 'offline',
          sipUser: `user_${extNumber}`,
          sipPass: 'secret123',
        },
        { transaction: t },
      );

      await this.transactionModel.create(
        {
          description: `Purchased Extension ${extNumber}`,
          amount: price,
          type: 'debit',
          userId,
        },
        { transaction: t },
      );

      await t.commit();
      return {
        message: 'Extension purchased successfully',
        newBalance: user.balance,
      };
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }
  async addBalance(userId: string, amount: number) {
    const t = await this.sequelize.transaction();
    try {
      const user = await this.userModel.findByPk(userId, { transaction: t });
      if (!user) {
        throw new NotFoundException(`User with ID ${userId} not found`);
      }
      user.balance = Number(user.balance) + amount;
      await user.save({ transaction: t });

      await this.transactionModel.create(
        {
          description: 'Account Refill',
          amount: amount,
          type: 'credit',
          userId,
        },
        { transaction: t },
      );

      await t.commit();
      return { message: 'Balance updated', newBalance: user.balance };
    } catch (e) {
      await t.rollback();
      throw e;
    }
  }
}
