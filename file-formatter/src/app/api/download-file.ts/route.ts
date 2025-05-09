import { NextRequest, NextResponse } from 'next/server';
import { downloadFileFromS3 } from '@/lib/aws';

export async function POST(request: NextRequest) {
  try {
    const { filePath } = await request.json();
    if (!filePath) return NextResponse.json({ error: 'filePath is required' }, { status: 400 });
    const fileData = await downloadFileFromS3(filePath);
    return NextResponse.json(fileData, { status: 200 });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}