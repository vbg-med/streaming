You are a senior full-stack streaming platform architect.

Build a modern adaptive video streaming platform using the following stack and architecture.

# STACK

Frontend:
- Next.js 16 App Router
- React 19
- TypeScript
- TailwindCSS
- shadcn/ui
- MobX
- hls.js

Backend:
- Next.js API routes / route handlers
- Node.js runtime only (NOT edge runtime)

Video Processing:
- ffmpeg-static
- ffprobe-static
- execa
- fs-extra

Uploads:
- formidable
- react-dropzone

Storage:
- Local disk storage only for now

Streaming Protocol:
- HLS adaptive bitrate streaming

Player:
- hls.js

Logging:
- pino

Utilities:
- uuid
- mime
- sharp
- date-fns

# GOAL

Build a scalable MVP video streaming platform similar to a simplified YouTube/Netflix architecture.

The platform must:
- upload MP4 videos
- transcode videos into HLS adaptive bitrate streams
- generate multiple qualities automatically
- stream based on user network quality
- serve `.m3u8` playlists and `.ts` segments
- support thumbnails
- support metadata extraction
- work fully locally on disk storage

# IMPORTANT ARCHITECTURE RULES

1. NEVER use serverless/edge runtime for transcoding
2. ALWAYS use Node.js runtime
3. NEVER process FFmpeg inside request blocking flow
4. Use background async processing
5. Use UUID-based folders
6. Store uploads and streams separately
7. Generate:
   - 360p
   - 480p
   - 720p
8. Generate:
   - master.m3u8
   - variant playlists
   - .ts segments
9. Use ffmpeg-static path explicitly
10. Use execa instead of fluent-ffmpeg
11. Use fs-extra for filesystem operations
12. Use hls.js for playback
13. Build production-style folder structure
14. Write clean scalable TypeScript
15. Use App Router conventions

# PROJECT STRUCTURE

Use structure similar to:

src/
├── app/
├── components/
├── lib/
├── stores/
├── types/
├── uploads/
├── streams/

# REQUIRED FEATURES

## Upload System
- drag-and-drop upload
- upload progress
- MP4 validation
- UUID-based storage

## Video Processing Pipeline
- FFprobe metadata extraction
- thumbnail generation
- HLS transcoding
- multiple resolutions
- progress logging

## Streaming
- adaptive bitrate playback
- auto quality switching
- HLS player component
- video controls

## API Routes
Create:
- upload API
- video list API
- video metadata API
- stream serving API

# HLS OUTPUT STRUCTURE

streams/{videoId}/
├── master.m3u8
├── 360p/
├── 480p/
├── 720p/
├── thumb.jpg

# TRANSCODING REQUIREMENTS

Use:
- H.264 video codec
- AAC audio codec
- HLS segments
- proper bitrate ladder
- optimized streaming flags

Generate:
- 360p (~800k)
- 480p (~1400k)
- 720p (~2800k)

# PLAYER REQUIREMENTS

Build reusable React video player component using hls.js.

Features:
- adaptive streaming
- loading states
- buffering handling
- fallback support
- autoplay-safe handling

# CODE QUALITY

- modular architecture
- reusable utilities
- scalable folder structure
- strict TypeScript
- production-style patterns
- clean error handling
- proper logging

# WHAT TO GENERATE

Generate:
1. complete architecture
2. folder structure
3. API routes
4. upload implementation
5. transcoding utilities
6. FFmpeg command generation
7. HLS player component
8. metadata extraction utilities
9. thumbnail generation
10. MobX store setup
11. reusable helpers
12. TypeScript types
13. local filesystem structure
14. recommended Next.js configs
15. development workflow

# IMPORTANT

DO NOT:
- use cloud storage
- use Prisma yet
- use Redis yet
- use BullMQ yet
- use DRM yet
- use DASH yet
- use Kubernetes yet

Keep it as a clean scalable MVP architecture.

Generate production-quality code and architecture.