export type VideoStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface VideoMetadata {
  id: string;
  title: string;
  filename: string;
  duration?: number;
  width?: number;
  height?: number;
  size: number;
  status: VideoStatus;
  progress: number;
  createdAt: number;
  thumbnailUrl?: string;
  hlsUrl?: string;
  spritesUrl?: string;
  spriteConfig?: {
    interval: number;
    columns: number;
    width: number;
    height: number;
  };
}

export interface TranscodingJob {
  videoId: string;
  startTime: number;
  endTime?: number;
  currentResolution?: string;
  error?: string;
}
