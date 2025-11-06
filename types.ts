export enum MimeType {
    JPEG = 'image/jpeg',
    PNG = 'image/png',
    WEBP = 'image/webp',
}

export interface ImageDataState {
    base64: string;
    mimeType: MimeType;
    displayUrl: string;
}

export type UpscaleMode = 'simple' | 'ai';