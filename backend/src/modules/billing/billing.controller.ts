import { Controller, Post, Body, UseGuards, Get } from '@nestjs/common';
import { BillingService } from './billing.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { GetUser } from '../../common/decorators/get-user.decorator';

@Controller('billing')
@UseGuards(JwtAuthGuard)
export class BillingController {
  constructor(private billingService: BillingService) {}

  @Post('refill')
  async refill(@GetUser('id') userId: string, @Body('amount') amount: number) {
    return this.billingService.addBalance(userId, amount);
  }

  @Post('purchase-extension')
  async purchase(
    @GetUser('id') userId: string,
    @Body('extNumber') extNumber: string,
  ) {
    return this.billingService.purchaseExtension(userId, extNumber);
  }
}
