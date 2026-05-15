import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';

import { AuthModule } from '../auth/auth.module';
import { Transaction } from 'src/database/models/transaction.model';
import { BillingService } from './billing.service';
import { BillingController } from './billing.controller';
import { User } from 'src/database/models/user.model';
import { Extension } from 'src/database/models/extension.model';

@Module({
  imports: [
    SequelizeModule.forFeature([Transaction, User, Extension]),
    AuthModule,
  ],
  providers: [BillingService],
  controllers: [BillingController],
})
export class BillingModule {}
