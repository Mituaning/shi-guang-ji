import { MediaFile as MediaFileRecord } from './database';

export interface MediaFile extends MediaFileRecord {
  description?: string;
  tags?: string[];
  is_public?: boolean;
  thumbnail_url?: string;
  metadata?: {
    width?: number;
    height?: number;
    duration?: number;
    [key: string]: unknown;
  };
}
