import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Extension } from 'src/database/models/extension.model';
import { ExtensionsController } from './extensions.controller';
import { ExtensionsService } from './extensions.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [SequelizeModule.forFeature([Extension]), AuthModule],
  providers: [ExtensionsService],
  controllers: [ExtensionsController],
})
export class ExtensionsModule {}
