import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs-extra';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const UPLOADS_DIR = path.join(process.cwd(), 'src/uploads');
const STREAMS_DIR = path.join(process.cwd(), 'src/streams');
const METADATA_FILE = path.join(UPLOADS_DIR, 'metadata.json');

// DELETE video
export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    try {
        const content = await fs.readFile(METADATA_FILE, 'utf-8');
        let data = JSON.parse(content);
        const video = data.find((v: any) => v.id === id);

        if (!video) {
            return NextResponse.json({ error: 'Video not found' }, { status: 404 });
        }

        // 1. Remove from metadata
        data = data.filter((v: any) => v.id !== id);
        await fs.writeFile(METADATA_FILE, JSON.stringify(data, null, 2));

        // 2. Delete stream files
        const streamDir = path.join(STREAMS_DIR, id);
        if (await fs.pathExists(streamDir)) {
            await fs.remove(streamDir);
        }

        // 3. Delete upload file if it exists
        // Note: We might need to track the actual upload filename if it's different from the ID
        // For now, our upload route saves it as {id}{ext}
        const files = await fs.readdir(UPLOADS_DIR);
        for (const file of files) {
            if (file.startsWith(id)) {
                await fs.remove(path.join(UPLOADS_DIR, file));
            }
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Delete error:', error);
        return NextResponse.json({ error: 'Failed to delete video' }, { status: 500 });
    }
}

// PATCH video (Update title)
export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { title } = await req.json();

    try {
        const content = await fs.readFile(METADATA_FILE, 'utf-8');
        let data = JSON.parse(content);
        const index = data.findIndex((v: any) => v.id === id);

        if (index === -1) {
            return NextResponse.json({ error: 'Video not found' }, { status: 404 });
        }

        data[index].title = title;
        await fs.writeFile(METADATA_FILE, JSON.stringify(data, null, 2));

        return NextResponse.json(data[index]);
    } catch (error) {
        console.error('Update error:', error);
        return NextResponse.json({ error: 'Failed to update video' }, { status: 500 });
    }
}
