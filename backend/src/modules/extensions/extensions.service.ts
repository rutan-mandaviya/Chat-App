import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Extension } from '../../database/models/extension.model';

@Injectable()
export class ExtensionsService {
  constructor(
    @InjectModel(Extension) private extensionModel: typeof Extension,
  ) { }

  async findByUser(userId: string) {
    return this.extensionModel.findAll({
      where: { userId },
      attributes: ['extNumber', 'status', 'sipUser'],
    });
  }
}
