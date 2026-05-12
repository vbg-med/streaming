'use client';

import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { observer } from 'mobx-react-lite';
import { videoStore } from '@/stores/VideoStore';
import { Upload, FileVideo, CheckCircle2, Loader2 } from 'lucide-react';

const UploadZone = observer(() => {
  const [dragActive, setDragActive] = useState(false);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    videoStore.setUploading(true);
    videoStore.setUploadProgress(0);

    const formData = new FormData();
    formData.append('video', file);
    formData.append('title', file.name.replace(/\.[^/.]+$/, ""));

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Upload failed');

      const newVideo = await response.json();
      videoStore.addVideo(newVideo);
      videoStore.setUploading(false);
      
      // Refresh list to see processing status
      videoStore.fetchVideos();
    } catch (error) {
      console.error('Upload error:', error);
      videoStore.setUploading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'video/mp4': ['.mp4'],
      'video/quicktime': ['.mov'],
    },
    multiple: false,
  });

  return (
    <div
      {...getRootProps()}
      className={`
        relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-3xl transition-all
        ${isDragActive ? 'border-primary bg-primary/5' : 'border-border bg-secondary/30'}
        ${videoStore.isUploading ? 'pointer-events-none opacity-50' : 'hover:border-primary/50 hover:bg-secondary/50 cursor-pointer'}
      `}
    >
      <input {...getInputProps()} />
      
      <div className="flex flex-col items-center gap-4 text-center">
        {videoStore.isUploading ? (
          <>
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <div>
              <p className="text-lg font-medium">Uploading Video...</p>
              <p className="text-sm text-muted-foreground">Please wait while we process your file</p>
            </div>
          </>
        ) : (
          <>
            <div className="p-4 rounded-full bg-secondary text-muted-foreground group-hover:text-foreground transition-colors">
              <Upload className="w-8 h-8" />
            </div>
            <div>
              <p className="text-lg font-medium">
                {isDragActive ? 'Drop it here!' : 'Drag & drop video here'}
              </p>
              <p className="text-sm text-muted-foreground">MP4 or MOV up to 500MB</p>
            </div>
          </>
        )}
      </div>

      {videoStore.isUploading && (
        <div className="absolute bottom-0 left-0 w-full h-1 bg-zinc-800 rounded-b-3xl overflow-hidden">
          <div 
            className="h-full bg-primary transition-all duration-300" 
            style={{ width: `${videoStore.uploadProgress}%` }}
          />
        </div>
      )}
    </div>
  );
});

export default UploadZone;
