// auth.controller.ts
import { Controller, Post, Body, Get, Request, UseGuards, ParseIntPipe, Param, Patch, UploadedFile, UseInterceptors } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { ApiAuthController, ApiRegister, ApiLogin, ApiGetProfile, ApiUpdateProfile, ApiUploadAvatar } from './swagger/auth.swagger';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { ApiOperation } from '@nestjs/swagger/dist/decorators/api-operation.decorator';
import { FileInterceptor } from '@nestjs/platform-express';

@ApiAuthController()
@Controller('auth')

export class AuthController {
  constructor(private authService: AuthService) { }

  @Post('register')
  @ApiRegister()
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @ApiLogin()
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  @ApiGetProfile()
  async getMyProfile(@Request() req) {
    const userId = req.user.id;
    return this.authService.getUserProfile(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile/:userId')
  @ApiOperation({ summary: 'Get any user profile by ID' })
  async getUserProfile(@Param('userId', ParseIntPipe) userId: number) {
    return this.authService.getUserProfile(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('profile')
  @ApiUpdateProfile()
  async updateProfile(
    @Request() req,
    @Body() data: { name?: string; bio?: string },
  ) {
    const userId = req.user.id;
    return this.authService.updateProfile(userId, data);
  }

  @UseGuards(JwtAuthGuard)
  @Post('avatar')
  @ApiUploadAvatar()
  @UseInterceptors(FileInterceptor('avatar'))
  async uploadAvatar(
    @Request() req,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const userId = req.user.id;
    return this.authService.uploadAvatar(userId, file);
  }



}