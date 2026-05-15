import { Injectable } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UploadService {
    constructor(private configService: ConfigService) {
        cloudinary.config({
            cloud_name: this.configService.get('CLOUDINARY_CLOUD_NAME'),
            api_key: this.configService.get('CLOUDINARY_API_KEY'),
            api_secret: this.configService.get('CLOUDINARY_API_SECRET'),
        });
    }

    async uploadImage(file: Express.Multer.File): Promise<string> {
        return new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    folder: 'chat-avatars',
                    transformation: [
                        { width: 200, height: 200, crop: 'fill', gravity: 'face' },
                    ],
                },
                (error, result) => {
                    if (error) return reject(error);
                    if (!result) return reject(new Error('No result from Cloudinary'));
                    resolve(result.secure_url);
                },
            );

            uploadStream.end(file.buffer);
        });
    }
    async uploadChatFile(
        file: Express.Multer.File,
    ): Promise<{ url: string; type: 'image' | 'file' }> {
        return new Promise((resolve, reject) => {
            const isImage = file.mimetype.startsWith('image/');

            const options: any = {
                folder: 'chat-files',
                resource_type: isImage ? 'image' : 'raw',
            };

            // Compress images
            if (isImage) {
                options.transformation = [
                    { width: 800, quality: 'auto:good', fetch_format: 'auto' },
                ];
            }

            const uploadStream = cloudinary.uploader.upload_stream(
                options,
                (error, result) => {
                    if (error) return reject(error);
                    if (!result) return reject(new Error('No result from Cloudinary'));
                    resolve({
                        url: result.secure_url,
                        type: isImage ? 'image' : 'file',
                    });
                },
            );

            uploadStream.end(file.buffer);
        });
    }

    async deleteImage(url: string): Promise<void> {
        const publicId = this.extractPublicId(url);
        if (publicId) {
            await cloudinary.uploader.destroy(publicId);
        }
    }

    private extractPublicId(url: string): string {
        const parts = url.split('/');
        const filename = parts[parts.length - 1];
        const folder = parts[parts.length - 2];
        return `${folder}/${filename.split('.')[0]}`;
    }
}