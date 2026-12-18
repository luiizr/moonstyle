import { put } from '@vercel/blob';

export class StorageNotConfigured extends Error {}

// Guarda uma imagem (JPEG já reduzida pelo app) no Vercel Blob e devolve a URL pública.
export async function saveImage(folder: string, body: Buffer) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) throw new StorageNotConfigured();
  const blob = await put(`${folder}/${Date.now()}.jpg`, body, {
    access: 'public',
    contentType: 'image/jpeg',
    addRandomSuffix: true,
  });
  return blob.url;
}
