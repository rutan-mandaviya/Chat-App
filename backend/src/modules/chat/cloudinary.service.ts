// src/chat/cloudinary.service.ts
import { Injectable } from '@nestjs/common';
import { v2 as cloudinary, UploadApiResponse, UploadApiErrorResponse } from 'cloudinary';
import { Readable } from 'stream';

@Injectable()
export class CloudinaryService {
    constructor() {
        // Configure Cloudinary
        cloudinary.config({
            cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
            api_key: process.env.CLOUDINARY_API_KEY,
            api_secret: process.env.CLOUDINARY_API_SECRET,
        });
    }

    async uploadFile(
        file: Express.Multer.File,
        folder: string = 'chat-files'
    ): Promise<UploadApiResponse> {
        return new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    folder,
                    resource_type: 'auto', // Automatically detect file type
                    transformation: this.getTransformation(file.mimetype),
                },
                (error: UploadApiErrorResponse, result: UploadApiResponse) => {
                    if (error) return reject(error);
                    resolve(result);
                }
            );

            // Convert buffer to stream and upload
            const bufferStream = new Readable();
            bufferStream.push(file.buffer);
            bufferStream.push(null);
            bufferStream.pipe(uploadStream);
        });
    }

    async uploadImage(
        file: Express.Multer.File,
        folder: string = 'chat-images'
    ): Promise<UploadApiResponse> {
        return new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    folder,
                    resource_type: 'image',
                    // Optimize images
                    transformation: [
                        { width: 1200, height: 1200, crop: 'limit' },
                        { quality: 'auto:good' },
                        { fetch_format: 'auto' }
                    ],
                },
                (error: UploadApiErrorResponse, result: UploadApiResponse) => {
                    if (error) return reject(error);
                    resolve(result);
                }
            );

            const bufferStream = new Readable();
            bufferStream.push(file.buffer);
            bufferStream.push(null);
            bufferStream.pipe(uploadStream);
        });
    }

    async deleteFile(publicId: string): Promise<any> {
        return cloudinary.uploader.destroy(publicId);
    }

    // Get file type from MIME type
    getFileType(mimetype: string): 'image' | 'video' | 'file' {
        if (mimetype.startsWith('image/')) return 'image';
        if (mimetype.startsWith('video/')) return 'video';
        return 'file';
    }

    // Get appropriate transformation based on file type
    private getTransformation(mimetype: string): any[] {
        if (mimetype.startsWith('image/')) {
            return [
                { width: 1200, height: 1200, crop: 'limit' },
                { quality: 'auto:good' },
            ];
        }
        if (mimetype.startsWith('video/')) {
            return [
                { width: 1280, height: 720, crop: 'limit' },
                { quality: 'auto' },
            ];
        }
        return [];
    }

    // Generate thumbnail for files
    async generateThumbnail(publicId: string): Promise<string> {
        return cloudinary.url(publicId, {
            transformation: [
                { width: 200, height: 200, crop: 'fill' },
                { quality: 'auto:low' },
            ],
        });
    }
}