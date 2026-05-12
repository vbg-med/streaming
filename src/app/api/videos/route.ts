import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs-extra';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const UPLOADS_DIR = path.join(process.cwd(), 'src/uploads');
const METADATA_FILE = path.join(UPLOADS_DIR, 'metadata.json');

export async function GET() {
    try {
        await fs.ensureFile(METADATA_FILE);
        const content = await fs.readFile(METADATA_FILE, 'utf-8');
        const videos = content ? JSON.parse(content) : [];
        return NextResponse.json(videos);
    } catch (error) {
        console.error('Failed to list videos:', error);
        return NextResponse.json([], { status: 500 });
    }
}
