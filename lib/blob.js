import { del } from '@vercel/blob';

// Remove stored files from Vercel Blob. Rows come from the files table.
export async function removeBlobs(rows) {
  const urls = rows.flatMap((r) => [r.url, r.download_url].filter(Boolean));
  if (urls.length) await del(urls);
}
