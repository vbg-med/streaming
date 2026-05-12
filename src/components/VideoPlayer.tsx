'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Hls from 'hls.js';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Minimize, 
  Settings, 
  Check, 
  RotateCcw,
  SkipForward,
  SkipBack
} from 'lucide-react';

interface VideoPlayerProps {
  src: string;
  poster?: string;
  spritesUrl?: string;
  spriteConfig?: {
    interval: number;
    columns: number;
    width: number;
    height: number;
  };
}

interface QualityLevel {
  id: number;
  height: number;
  bitrate: number;
  name: string;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ src, poster, spritesUrl, spriteConfig }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);

  // Video State
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  
  // Quality State
  const [levels, setLevels] = useState<QualityLevel[]>([]);
  const [currentLevel, setCurrentLevel] = useState<number>(-1);
  const [isAuto, setIsAuto] = useState(true);
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [actualHeight, setActualHeight] = useState<number>(0);
  const [isSwitching, setIsSwitching] = useState(false);
  
  // Scrub Preview State
  const [previewTime, setPreviewTime] = useState(0);
  const [previewPos, setPreviewPos] = useState(0);
  const [showPreview, setShowPreview] = useState(false);

  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (Hls.isSupported()) {
      const hls = new Hls({
        capLevelToPlayerSize: true,
        autoStartLoad: true,
        maxBufferLength: 60,
        maxMaxBufferLength: 120,
        maxBufferSize: 60 * 1024 * 1024,
      });
      hlsRef.current = hls;

      hls.loadSource(src);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, (event, data) => {
        const qualityLevels = data.levels.map((level, index) => ({
          id: index,
          height: level.height,
          bitrate: level.bitrate,
          name: `${level.height}p`
        }));
        setLevels(qualityLevels);
      });

      hls.on(Hls.Events.LEVEL_SWITCHED, (event, data) => {
        const level = hls.levels[data.level];
        if (level) setActualHeight(level.height);
      });

      hls.on(Hls.Events.ERROR, (event, data) => {
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR: hls.startLoad(); break;
            case Hls.ErrorTypes.MEDIA_ERROR: hls.recoverMediaError(); break;
            default: hls.destroy(); break;
          }
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
    }

    return () => {
      if (hlsRef.current) hlsRef.current.destroy();
    };
  }, [src]);

  // Video Event Handlers
  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      setProgress((video.currentTime / video.duration) * 100);
      
      // Calculate buffered percentage
      if (video.buffered.length > 0) {
        const bufferedEnd = video.buffered.end(video.buffered.length - 1);
        setBuffered((bufferedEnd / video.duration) * 100);
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) setDuration(videoRef.current.duration);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = (parseFloat(e.target.value) / 100) * duration;
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setProgress(parseFloat(e.target.value));
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
      setIsMuted(val === 0);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const calculateSpritePos = (time: number, config: any) => {
    const frameIndex = Math.floor(time / config.interval);
    const col = frameIndex % config.columns;
    const row = Math.floor(frameIndex / config.columns);
    return `-${col * 100}% -${row * 100}%`;
  };

  const handleMouseMoveProgress = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setPreviewTime((percentage / 100) * duration);
    setPreviewPos(percentage);
    setShowPreview(true);
  };

  const changeQuality = (levelId: number) => {
    const hls = hlsRef.current;
    const video = videoRef.current;
    if (hls && video) {
      setIsSwitching(true);
      const wasPlaying = !video.paused;
      video.pause();
      
      hls.currentLevel = levelId;
      if (levelId !== -1) hls.loadLevel = levelId;

      setCurrentLevel(levelId);
      setIsAuto(levelId === -1);
      setShowQualityMenu(false);

      const onBuffered = () => {
        setIsSwitching(false);
        if (wasPlaying) video.play();
        hls.off(Hls.Events.FRAG_BUFFERED, onBuffered);
      };
      hls.on(Hls.Events.FRAG_BUFFERED, onBuffered);
      setTimeout(() => setIsSwitching(false), 3000);
    }
  };

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="group relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-2xl ring-1 ring-white/10 select-none"
    >
      {/* Loading Overlay */}
      {isSwitching && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
          <p className="mt-4 text-xs font-bold uppercase tracking-widest text-white/80">Switching Quality</p>
        </div>
      )}

      {/* Video Element */}
      <video
        ref={videoRef}
        poster={poster}
        onClick={togglePlay}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        className="h-full w-full object-contain cursor-pointer"
        playsInline
      />

      {/* Big Play/Pause Overlay Toggle */}
      {!isPlaying && !isSwitching && (
        <div 
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center bg-black/20 cursor-pointer group-hover:bg-black/30 transition-all"
        >
          <div className="w-20 h-20 flex items-center justify-center rounded-full bg-indigo-500/90 text-white shadow-2xl scale-90 group-hover:scale-100 transition-transform">
            <Play className="w-10 h-10 fill-current" />
          </div>
        </div>
      )}

      {/* Custom Controls Container */}
      <div className={`
        absolute inset-x-0 bottom-0 z-20 p-4 pt-20 bg-gradient-to-t from-black/90 via-black/40 to-transparent transition-opacity duration-300
        ${showControls ? 'opacity-100' : 'opacity-0'}
      `}>
        {/* Progress Bar */}
        <div 
          className="relative group/progress mb-4"
          onMouseMove={handleMouseMoveProgress}
          onMouseLeave={() => setShowPreview(false)}
        >
          {/* Scrub Preview Thumbnail */}
          {showPreview && spritesUrl && spriteConfig && (
            <div 
              className="absolute bottom-full mb-4 -translate-x-1/2 flex flex-col items-center pointer-events-none"
              style={{ left: `${previewPos}%` }}
            >
              <div 
                className="rounded-lg border-2 border-white/20 bg-zinc-900 shadow-2xl overflow-hidden"
                style={{ 
                  width: spriteConfig.width, 
                  height: spriteConfig.height,
                  backgroundImage: `url(${spritesUrl})`,
                  backgroundPosition: calculateSpritePos(previewTime, spriteConfig),
                  backgroundSize: `${spriteConfig.columns * 100}% auto`
                }}
              />
              <div className="mt-2 px-2 py-0.5 rounded bg-black/80 text-[10px] font-bold text-white tabular-nums ring-1 ring-white/10">
                {formatTime(previewTime)}
              </div>
            </div>
          )}

          <input
            type="range"
            min="0"
            max="100"
            step="0.1"
            value={progress}
            onChange={handleSeek}
            className="absolute inset-0 w-full h-1.5 opacity-0 cursor-pointer z-10"
          />
          <div className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden relative">
            {/* Buffered Progress */}
            <div 
              className="absolute h-full bg-white/20 transition-all duration-300" 
              style={{ width: `${buffered}%` }}
            />
            {/* Play Progress */}
            <div 
              className="absolute h-full bg-indigo-500 transition-all duration-100" 
              style={{ width: `${progress}%` }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-lg scale-0 group-hover/progress:scale-100 transition-transform" />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button onClick={togglePlay} className="text-white hover:text-indigo-400 transition-colors">
              {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current" />}
            </button>
            
            <div className="flex items-center gap-2 group/volume">
              <button onClick={toggleMute} className="text-white hover:text-indigo-400 transition-colors">
                {isMuted || volume === 0 ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={handleVolumeChange}
                className="w-0 overflow-hidden group-hover/volume:w-20 transition-all duration-300 accent-white"
              />
            </div>

            <div className="text-xs font-medium text-white/90 font-mono">
              {formatTime(videoRef.current?.currentTime || 0)} / {formatTime(duration)}
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Quality Selector */}
            <div className="relative">
              <button
                onClick={() => setShowQualityMenu(!showQualityMenu)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all"
              >
                <Settings className={`w-4 h-4 ${showQualityMenu ? 'rotate-90' : ''} transition-transform`} />
                {isAuto ? `Auto (${actualHeight}p)` : `${levels[currentLevel]?.name || ''}`}
              </button>

              {showQualityMenu && (
                <div className="absolute bottom-full right-0 mb-4 w-40 rounded-xl bg-zinc-900/95 backdrop-blur-xl border border-white/10 shadow-2xl overflow-hidden">
                  <div className="p-2 border-b border-white/5 bg-white/5">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 px-2">Quality</span>
                  </div>
                  <div className="py-1">
                    <button
                      onClick={() => changeQuality(-1)}
                      className="w-full flex items-center justify-between px-4 py-2 text-sm text-zinc-300 hover:bg-white/10 hover:text-white transition-colors"
                    >
                      <span className="flex items-center gap-2">Auto</span>
                      {isAuto && <Check className="w-4 h-4 text-indigo-400" />}
                    </button>
                    {levels.slice().reverse().map((level) => (
                      <button
                        key={level.id}
                        onClick={() => changeQuality(level.id)}
                        className="w-full flex items-center justify-between px-4 py-2 text-sm text-zinc-300 hover:bg-white/10 hover:text-white transition-colors"
                      >
                        <span>{level.name}</span>
                        {currentLevel === level.id && <Check className="w-4 h-4 text-indigo-400" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button onClick={toggleFullscreen} className="text-white hover:text-indigo-400 transition-colors">
              {isFullscreen ? <Minimize className="w-6 h-6" /> : <Maximize className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
