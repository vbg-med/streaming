import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs-extra';
import { v4 as uuidv4 } from 'uuid';
import { transcodeToHLS, getMetadata } from '@/lib/transcoder';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const UPLOADS_DIR = path.join(process.cwd(), 'src/uploads');
const METADATA_FILE = path.join(UPLOADS_DIR, 'metadata.json');

export async function POST(req: NextRequest) {
    try {
        console.log('Starting upload processing...');
        const formData = await req.formData();
        const videoFile = formData.get('video') as File;
        const title = (formData.get('title') as string) || 'Untitled Video';

        if (!videoFile) {
            return NextResponse.json({ error: 'No video file uploaded' }, { status: 400 });
        }

        const videoId = uuidv4();
        const extension = path.extname(videoFile.name) || '.mp4';
        const tempFilePath = path.join(UPLOADS_DIR, `${videoId}${extension}`);

        console.log(`Saving temp file to ${tempFilePath}...`);
        
        // Save file using streams for better memory efficiency
        await new Promise<void>(async (resolve, reject) => {
            const fileStream = fs.createWriteStream(tempFilePath);
            const reader = videoFile.stream().getReader();
            
            try {
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    fileStream.write(value);
                }
                fileStream.end();
                fileStream.on('finish', resolve);
                fileStream.on('error', reject);
            } catch (err) {
                fileStream.destroy();
                reject(err);
            }
        });

        console.log('Extracting metadata...');
        const probeData = await getMetadata(tempFilePath);
        const duration = parseFloat(probeData.format?.duration) || 0;
        const width = probeData.streams?.[0]?.width;
        const height = probeData.streams?.[0]?.height;

        // Initial metadata
        const metadata = {
            id: videoId,
            title,
            filename: videoFile.name,
            size: videoFile.size,
            duration,
            width,
            height,
            status: 'processing',
            progress: 0,
            createdAt: Date.now(),
        };

        // Save metadata
        await fs.ensureFile(METADATA_FILE);
        let allMetadata = [];
        try {
            const content = await fs.readFile(METADATA_FILE, 'utf-8');
            if (content) {
                allMetadata = JSON.parse(content);
            }
        } catch (e) {
            console.error('Error reading metadata file:', e);
        }
        allMetadata.unshift(metadata);
        await fs.writeFile(METADATA_FILE, JSON.stringify(allMetadata, null, 2));

        console.log('Triggering background transcoding...');
        // Start transcoding in background
        transcodeToHLS({
            videoId,
            inputPath: tempFilePath
        }).then(async (result) => {
            console.log(`Transcoding finished for ${videoId}`);
            const content = await fs.readFile(METADATA_FILE, 'utf-8');
            const data = JSON.parse(content);
            const index = data.findIndex((v: any) => v.id === videoId);
            if (index !== -1) {
                data[index].status = 'completed';
                data[index].hlsUrl = `/api/stream/${videoId}/master.m3u8`;
                data[index].thumbnailUrl = `/api/stream/${videoId}/thumb.jpg`;
                data[index].spritesUrl = `/api/stream/${videoId}/sprites.jpg`;
                data[index].spriteConfig = result.spriteConfig;
                await fs.writeFile(METADATA_FILE, JSON.stringify(data, null, 2));
            }
        }).catch(async (error) => {
            console.error('Transcoding background error:', error);
            const content = await fs.readFile(METADATA_FILE, 'utf-8');
            const data = JSON.parse(content);
            const index = data.findIndex((v: any) => v.id === videoId);
            if (index !== -1) {
                data[index].status = 'failed';
                await fs.writeFile(METADATA_FILE, JSON.stringify(data, null, 2));
            }
        });

        return NextResponse.json(metadata);
    } catch (error) {
        console.error('Upload error:', error);
        return NextResponse.json({ error: (error as any).message || 'Upload failed' }, { status: 500 });
    }
}
