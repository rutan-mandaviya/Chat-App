import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/sequelize';
import { User } from '../../database/models/user.model';
import * as bcrypt from 'bcrypt';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User) private userModel: typeof User,
    private jwtService: JwtService,
    private uploadService: UploadService,
  ) { }

  async register(dto: RegisterDto) {
    const exists = await this.userModel.findOne({
      where: { email: dto.email },
    });
    if (exists) throw new BadRequestException('User already exists');

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(dto.password, salt);

    const user = await this.userModel.create({
      email: dto.email,
      passwordHash: hashedPassword,
    });

    return this.generateToken(user);
  }

  async login(dto: LoginDto) {
    const user = await this.userModel.findOne({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch) throw new UnauthorizedException('Invalid credentials');

    return this.generateToken(user);
  }

  private async generateToken(user: User) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      access_token: this.jwtService.sign(payload, {
        secret: process.env.JWT_SECRET,
      }),
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        balance: user.balance,
      },
    };
  }


  async updateProfile(
    userId: number,
    data: {
      name?: string;
      bio?: string;
      avatar?: string;
    },
  ) {
    const user = await this.userModel.findByPk(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Update fields
    if (data.name !== undefined) user.name = data.name;
    if (data.bio !== undefined) user.bio = data.bio;
    if (data.avatar !== undefined) {
      // Delete old avatar if exists
      if (user.avatar) {
        await this.uploadService.deleteImage(user.avatar);
      }
      user.avatar = data.avatar;
    }

    await user.save();

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
      bio: user.bio,
      role: user.role,
    };
  }

  // Upload avatar
  async uploadAvatar(userId: number, file: Express.Multer.File) {
    const url = await this.uploadService.uploadImage(file);
    return this.updateProfile(userId, { avatar: url });
  }

  // Get user profile
  async getUserProfile(userId: number) {
    const user = await this.userModel.findByPk(userId, {
      attributes: ['id', 'email', 'name', 'avatar', 'bio', 'role', 'isOnline', 'lastSeen', 'createdAt'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }
}
