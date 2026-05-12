'use client';

import React, { useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { videoStore } from '@/stores/VideoStore';
import { VideoMetadata } from '@/types/video';
import VideoPlayer from './VideoPlayer';
import { 
  Play, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Trash2, 
  Pencil, 
  X, 
  Check 
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const VideoList = observer(() => {
  const [selectedVideo, setSelectedVideo] = useState<VideoMetadata | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  useEffect(() => {
    videoStore.fetchVideos();
    
    const interval = setInterval(() => {
      const hasProcessing = videoStore.videos.some(v => v.status === 'processing');
      if (hasProcessing) {
        videoStore.fetchVideos();
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleStartEdit = (e: React.MouseEvent, video: VideoMetadata) => {
    e.stopPropagation();
    setEditingId(video.id);
    setEditTitle(video.title);
  };

  const handleCancelEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(null);
  };

  const handleSaveEdit = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (editTitle.trim()) {
      await videoStore.renameVideo(id, editTitle.trim());
      setEditingId(null);
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this video? This will remove all processed files.')) {
      await videoStore.deleteVideo(id);
      if (selectedVideo?.id === id) {
        setSelectedVideo(null);
      }
    }
  };

  return (
    <div className="space-y-12">
      {selectedVideo && (
        <div className="space-y-4 animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-zinc-100">{selectedVideo.title}</h2>
            <button 
              onClick={() => setSelectedVideo(null)}
              className="px-4 py-2 rounded-full bg-card border border-border text-sm text-muted-foreground hover:text-foreground hover:border-primary/50 transition-all shadow-sm"
            >
              Close Player
            </button>
          </div>
          <VideoPlayer 
            src={selectedVideo.hlsUrl!} 
            poster={selectedVideo.thumbnailUrl} 
            spritesUrl={selectedVideo.spritesUrl}
            spriteConfig={selectedVideo.spriteConfig}
          />
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {videoStore.videos.map((video) => (
          <div 
            key={video.id}
            className={`
              group relative flex flex-col overflow-hidden rounded-3xl bg-card border border-border transition-all duration-300
              ${video.status === 'completed' ? 'hover:border-primary/50 hover:bg-secondary/40 cursor-pointer hover:shadow-2xl hover:shadow-primary/5' : 'opacity-80'}
            `}
            onClick={() => video.status === 'completed' && setSelectedVideo(video)}
          >
            {/* Thumbnail Area */}
            <div className="relative aspect-video bg-zinc-800 overflow-hidden">
              {video.thumbnailUrl ? (
                <img 
                  src={video.thumbnailUrl} 
                  alt={video.title}
                  className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-zinc-700">
                  <Play className="w-12 h-12 opacity-20" />
                </div>
              )}
              
              {/* Actions Overlay */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                <button 
                  onClick={(e) => handleStartEdit(e, video)}
                  className="p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 text-white transition-all transform translate-y-4 group-hover:translate-y-0 duration-300"
                  title="Edit Title"
                >
                  <Pencil className="w-5 h-5" />
                </button>
                <button 
                  onClick={(e) => handleDelete(e, video.id)}
                  className="p-3 rounded-full bg-red-500/20 hover:bg-red-500/40 backdrop-blur-md border border-red-500/20 text-red-400 hover:text-red-200 transition-all transform translate-y-4 group-hover:translate-y-0 duration-300 delay-75"
                  title="Delete Video"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>

              {/* Status Badge */}
              <div className="absolute top-4 right-4 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest backdrop-blur-xl bg-black/60 border border-white/10 flex items-center gap-2">
                {video.status === 'processing' && (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
                    <span className="text-amber-400">Processing</span>
                  </>
                )}
                {video.status === 'completed' && (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Ready</span>
                  </>
                )}
                {video.status === 'failed' && (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 text-red-400" />
                    <span className="text-red-400">Failed</span>
                  </>
                )}
              </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              {editingId === video.id ? (
                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <input
                    autoFocus
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="flex-1 bg-secondary border border-primary/50 rounded-lg px-3 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 ring-primary/20"
                  />
                  <button onClick={(e) => handleSaveEdit(e, video.id)} className="p-1.5 text-emerald-400 hover:bg-emerald-400/10 rounded-md transition-colors">
                    <Check className="w-4 h-4" />
                  </button>
                  <button onClick={handleCancelEdit} className="p-1.5 text-zinc-400 hover:bg-zinc-800 rounded-md transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <h3 className="text-lg font-semibold text-foreground line-clamp-1 transition-colors">
                  {video.title}
                </h3>
              )}
              
              <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {formatDistanceToNow(video.createdAt)} ago
                </span>
                <span className="px-2 py-0.5 rounded-md bg-secondary">
                  {(video.size / (1024 * 1024)).toFixed(1)} MB
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {videoStore.videos.length === 0 && !videoStore.isUploading && (
        <div className="text-center py-32 border-2 border-dashed border-border rounded-[2.5rem] bg-secondary/10 transition-colors hover:bg-secondary/20">
          <Play className="w-16 h-16 mx-auto mb-6 text-muted-foreground/30" />
          <h3 className="text-xl font-semibold text-muted-foreground mb-2">Your library is empty</h3>
          <p className="text-muted-foreground/60">Start your journey by uploading your first video above.</p>
        </div>
      )}
    </div>
  );
});

export default VideoList;
