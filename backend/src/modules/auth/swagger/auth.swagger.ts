// auth.decorator.ts
import { applyDecorators, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags, ApiBearerAuth, ApiBody, ApiConsumes } from '@nestjs/swagger';

export function ApiAuthController() {
  return applyDecorators(
    ApiTags('User Profile'),
    ApiBearerAuth('JWT-auth'),
  );

}

export function ApiRegister() {
  return applyDecorators(
    ApiOperation({ summary: 'Register new user' }),
    ApiResponse({ status: 201, description: 'User registered successfully' }),
    ApiResponse({ status: 400, description: 'Bad Request - Validation failed' }),
  );
}

export function ApiLogin() {
  return applyDecorators(
    HttpCode(HttpStatus.OK),
    ApiOperation({ summary: 'Login user' }),
    ApiResponse({ status: 200, description: 'User logged in successfully' }),
    ApiResponse({ status: 401, description: 'Invalid credentials' }),
  );
}



export function ApiProfileController() {
  return applyDecorators(
    ApiTags('User Profile'),
    ApiBearerAuth('JWT-auth'),
  );
}

export function ApiGetProfile() {
  return applyDecorators(
    ApiOperation({ summary: 'Get current user profile' }),
    ApiResponse({ status: 200, description: 'Profile data retrieved' }),
  );
}

export function ApiUpdateProfile() {
  return applyDecorators(
    ApiOperation({ summary: 'Update user profile (name, bio)' }),
    ApiResponse({ status: 200, description: 'Profile updated successfully' }),
  );
}

export function ApiUploadAvatar() {
  return applyDecorators(
    ApiOperation({ summary: 'Upload profile avatar' }),
    ApiConsumes('multipart/form-data'),
    ApiBody({
      schema: {
        type: 'object',
        properties: {
          avatar: { type: 'string', format: 'binary' },
        },
      },
    }),
    ApiResponse({ status: 201, description: 'Avatar uploaded' }),
  );
}