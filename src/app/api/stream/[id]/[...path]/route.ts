import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs-extra';
import mime from 'mime';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const STREAMS_DIR = path.join(process.cwd(), 'src/streams');

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string; path: string[] }> }
) {
    const { id, path: filePathArray } = await params;
    const filePath = path.join(STREAMS_DIR, id, ...filePathArray);

    try {
        if (!(await fs.pathExists(filePath))) {
            return new NextResponse('File not found', { status: 404 });
        }

        const fileBuffer = await fs.readFile(filePath);
        const contentType = mime.getType(filePath) || 'application/octet-stream';

        return new NextResponse(fileBuffer, {
            headers: {
                'Content-Type': contentType,
                'Access-Control-Allow-Origin': '*',
                'Cache-Control': 'public, max-age=31536000, immutable',
            },
        });
    } catch (error) {
        console.error('Streaming error:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
