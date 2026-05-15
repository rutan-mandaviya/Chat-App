import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class RegisterDto {


    @ApiProperty({ example: 'user1@test.com', description: 'The email address of the user' })
    @IsEmail()
    @IsNotEmpty()
    email!: string;

    @ApiProperty({ example: 'password123', description: 'Minimum 6 characters', minLength: 6 })
    @IsString()
    @MinLength(6)
    password!: string;
}

export class LoginDto {
    @ApiProperty({ example: 'user1@test.com', description: 'Username or Email' })
    @IsNotEmpty()
    @IsString()
    email!: string;

    @ApiProperty({ example: 'password123' })
    @IsNotEmpty()
    @IsString()
    password!: string;
}