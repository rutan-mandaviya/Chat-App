import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ExtensionsService } from './extensions.service';

@Controller('extensions')
export class ExtensionsController {
  constructor(private extensionsService: ExtensionsService) { }

  @UseGuards(JwtAuthGuard)
  @Get('my-team')
  async getTeam(@Request() req) {
    console.log('req', req.user.id);
    return this.extensionsService.findByUser(req.user.id);
  }
}
