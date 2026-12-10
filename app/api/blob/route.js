import { NextResponse } from 'next/server';
import { handleUpload } from '@vercel/blob/client';
import { isAdmin } from '@/lib/auth';

// Issues short-lived upload tokens so the browser can upload large files straight to Vercel Blob.
export async function POST(request) {
  const body = await request.json();
  try {
    const json = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => {
        if (!(await isAdmin())) throw new Error('Not authorised');
        return {
          maximumSizeInBytes: 200 * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
      onUploadCompleted: async () => {
        // Database rows are written by /api/files after the upload finishes.
      },
    });
    return NextResponse.json(json);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
