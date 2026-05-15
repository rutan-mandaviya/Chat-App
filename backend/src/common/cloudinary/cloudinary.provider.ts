import { v2 as cloudinary } from 'cloudinary';

export const CloudinaryProvider = {
    provide: 'CLOUDINARY',
    useFactory: () => {
        return cloudinary.config({
            cloud_name: 'dqpzyenqx',
            api_key: '213441194568926',
            api_secret: 'QfK6B4933Hlw9BgIhcPiuZ6Z00E',
        });
    },
};
