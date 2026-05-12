import { makeAutoObservable, runInAction } from 'mobx';
import { VideoMetadata } from '../types/video';

class VideoStore {
  videos: VideoMetadata[] = [];
  isUploading = false;
  uploadProgress = 0;

  constructor() {
    makeAutoObservable(this);
  }

  setVideos(videos: VideoMetadata[]) {
    this.videos = videos;
  }

  addVideo(video: VideoMetadata) {
    this.videos.unshift(video);
  }

  updateVideo(id: string, updates: Partial<VideoMetadata>) {
    const index = this.videos.findIndex((v) => v.id === id);
    if (index !== -1) {
      this.videos[index] = { ...this.videos[index], ...updates };
    }
  }

  setUploading(value: boolean) {
    this.isUploading = value;
  }

  setUploadProgress(value: number) {
    this.uploadProgress = value;
  }

  async deleteVideo(id: string) {
    try {
      const response = await fetch(`/api/videos/${id}`, { method: 'DELETE' });
      if (response.ok) {
        runInAction(() => {
          this.videos = this.videos.filter((v) => v.id !== id);
        });
      }
    } catch (error) {
      console.error('Failed to delete video', error);
    }
  }

  async renameVideo(id: string, newTitle: string) {
    try {
      const response = await fetch(`/api/videos/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle }),
      });
      if (response.ok) {
        const updatedVideo = await response.json();
        runInAction(() => {
          this.updateVideo(id, { title: updatedVideo.title });
        });
      }
    } catch (error) {
      console.error('Failed to rename video', error);
    }
  }

  async fetchVideos() {
    try {
      const response = await fetch('/api/videos');
      const data = await response.json();
      runInAction(() => {
        this.videos = data;
      });
    } catch (error) {
      console.error('Failed to fetch videos', error);
    }
  }
}

export const videoStore = new VideoStore();
