import path from 'path';
import fs from 'fs-extra';
import { execa } from 'execa';

import { v4 as uuidv4 } from 'uuid';
import pino from 'pino';

const FFMPEG_PATH = path.join(
  process.cwd(),
  'node_modules',
  'ffmpeg-static',
  'ffmpeg.exe'
);

const FFPROBE_PATH = path.join(
  process.cwd(),
  'node_modules',
  'ffprobe-static',
  'bin',
  'win32',
  'x64',
  'ffprobe.exe'
);

if (!fs.existsSync(FFMPEG_PATH)) {
  throw new Error(`FFmpeg not found: ${FFMPEG_PATH}`);
}

if (!fs.existsSync(FFPROBE_PATH)) {
  throw new Error(`FFprobe not found: ${FFPROBE_PATH}`);
}


const logger = pino();
// logger.info({
//   ffmpeg: FFMPEG_PATH,
//   ffprobe: FFPROBE_PATH
// });
if (!FFMPEG_PATH) {
  throw new Error('FFmpeg binary not found');
}

if (!FFPROBE_PATH) {
  throw new Error('FFprobe binary not found');
}

const UPLOADS_DIR = path.join(process.cwd(), 'src/uploads');
const STREAMS_DIR = path.join(process.cwd(), 'src/streams');

// Ensure directories exist
fs.ensureDirSync(UPLOADS_DIR);
fs.ensureDirSync(STREAMS_DIR);

export interface TranscodingOptions {
  videoId: string;
  inputPath: string;
}

export async function transcodeToHLS(options: TranscodingOptions) {
  const { videoId, inputPath } = options;
  const outputDir = path.join(STREAMS_DIR, videoId);
  await fs.ensureDir(outputDir);

  const masterPlaylistPath = path.join(outputDir, 'master.m3u8');

  // Resolution configurations
  const configs = [
    { name: '360p', resolution: '640x360', bitrate: '800k' },
    { name: '480p', resolution: '854x480', bitrate: '1400k' },
    { name: '720p', resolution: '1280x720', bitrate: '2800k' },
  ];

  try {
    logger.info({ videoId }, 'Starting transcoding pipeline');

    // 1. Generate Thumbnails
    const thumbPath = path.join(outputDir, 'thumb.jpg');
    await execa(FFMPEG_PATH!, [
      '-y',
      '-i', inputPath,
      '-ss', '00:00:01',
      '-vframes', '1',
      '-q:v', '2',
      thumbPath
    ]);
    logger.info({ videoId }, 'Thumbnail generated');

    // 2. Generate Sprite Sheet for scrubbing
    const spritesPath = path.join(outputDir, 'sprites.jpg');

    // Get duration to calculate interval and grid
    const probeData = await getMetadata(inputPath);
    const duration = parseFloat(probeData.format?.duration) || 0;

    // Target around 100 frames total for the sprite sheet
    // Minimum interval of 1 second
    const interval = Math.max(1, Math.floor(duration / 100));
    const frameCount = Math.floor(duration / interval);
    const columns = 10;
    const rows = Math.ceil(frameCount / columns);

    if (frameCount > 0) {
      logger.info({ videoId }, 'Generating sprite sheet');
      await execa(FFMPEG_PATH!, [
        '-y',
        '-i', inputPath,
        '-vf', `fps=1/${interval},scale=160:90,tile=${columns}x${rows}`,
        '-frames:v', '1',
        '-q:v', '2',
        spritesPath
      ]);
      logger.info({ videoId }, 'Sprite sheet generated');
    }

    // 3. Transcode to HLS (Multi-bitrate)
    // We'll run them sequentially for simplicity in MVP, but could be parallelized
    for (const config of configs) {
      const variantDir = path.join(outputDir, config.name);
      await fs.ensureDir(variantDir);

      logger.info({ videoId, quality: config.name }, 'Processing variant');

      await execa(FFMPEG_PATH!, [
        '-i', inputPath,
        '-s', config.resolution,
        '-c:v', 'libx264',
        '-b:v', config.bitrate,
        '-c:a', 'aac',
        '-b:a', '128k',
        '-f', 'hls',
        '-hls_time', '6',
        '-hls_list_size', '0',
        '-hls_segment_filename', path.join(variantDir, 'segment_%03d.ts'),
        path.join(variantDir, 'playlist.m3u8')
      ]);
    }

    // 3. Create Master Playlist
    const masterPlaylistContent = [
      '#EXTM3U',
      '#EXT-X-VERSION:3',
      '#EXT-X-STREAM-INF:BANDWIDTH=800000,RESOLUTION=640x360',
      '360p/playlist.m3u8',
      '#EXT-X-STREAM-INF:BANDWIDTH=1400000,RESOLUTION=854x480',
      '480p/playlist.m3u8',
      '#EXT-X-STREAM-INF:BANDWIDTH=2800000,RESOLUTION=1280x720',
      '720p/playlist.m3u8',
    ].join('\n');

    await fs.writeFile(masterPlaylistPath, masterPlaylistContent);
    logger.info({ videoId }, 'Transcoding completed successfully');

    // Clean up original upload
    await fs.remove(inputPath);

    return {
      success: true,
      hlsPath: masterPlaylistPath,
      spriteConfig: {
        interval,
        columns,
        width: 160,
        height: 90
      }
    };
  } catch (error) {
    logger.error({ videoId, error }, 'Transcoding failed');
    throw error;
  }
}

export async function getMetadata(filePath: string) {
  const { stdout } = await execa(FFPROBE_PATH!, [
    '-v', 'error',
    '-show_entries', 'format=duration:stream=width,height',
    '-of', 'json',
    filePath
  ]);
  return JSON.parse(stdout);
}
