import { NextRequest, NextResponse } from 'next/server';
import { getPresignedUrl } from '@/lib/aws';

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const updatedData = await Promise.all(
      data.map(async (item: any) => ({
        ...item,
        original_file_presigned_url: item.original_file_path ? await getPresignedUrl(item.original_file_path) : null,
        thumb_file_presigned_url: item.thumb_file_path ? await getPresignedUrl(item.thumb_file_path) : null,
      }))
    );
    return NextResponse.json(updatedData, { status: 200 });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}