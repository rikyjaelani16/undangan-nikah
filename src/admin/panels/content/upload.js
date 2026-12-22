import adminClient from '../../adminClient';
import { explainError } from '../../errors';

const BUCKET = 'undangan';
const MAX_BYTES = 10 * 1024 * 1024;
const MAX_SIDE = 1800;
// Foto di bawah ukuran ini dan tidak melebihi MAX_SIDE diunggah apa adanya.
const SMALL_BYTES = 600 * 1024;

const IMAGE_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const AUDIO_TYPES = { mp3: 'audio/mpeg', m4a: 'audio/mp4' };

const loadImage = async (file) => {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  } catch {
    throw new Error('Foto tidak bisa dibaca. Coba berkas lain.');
  } finally {
    URL.revokeObjectURL(url);
  }
};

const encode = (canvas, type) =>
  new Promise((resolve) => canvas.toBlob(resolve, type, 0.85));

// Browser modern menerapkan orientasi EXIF saat gambar dilukis ke canvas.
async function shrink(file) {
  const image = await loadImage(file);
  const longest = Math.max(image.naturalWidth, image.naturalHeight);
  if (longest <= MAX_SIDE && file.size <= SMALL_BYTES) return file;

  const scale = Math.min(1, MAX_SIDE / longest);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);
  const context = canvas.getContext('2d');
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  let type = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp';
  let blob = await encode(canvas, type);
  // Browser yang tidak bisa membuat WebP memberi PNG; pakai JPEG berlatar putih.
  if (blob && blob.type !== type) {
    type = 'image/jpeg';
    context.globalCompositeOperation = 'destination-over';
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    blob = await encode(canvas, type);
  }
  if (!blob) throw new Error('Foto gagal diperkecil di browser ini.');
  return scale === 1 && blob.size >= file.size ? file : blob;
}

// crypto.randomUUID tidak ada di http selain localhost.
const uniqueName = (extension) => {
  const random = Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) =>
    byte.toString(16).padStart(2, '0')
  ).join('');
  return `${Date.now().toString(36)}-${random}.${extension}`;
};

async function put(folder, blob, extension) {
  if (blob.size > MAX_BYTES) throw new Error('Berkas lebih dari 10 MB.');

  const path = `${folder}/${uniqueName(extension)}`;
  const bucket = adminClient.storage.from(BUCKET);
  const { error } = await bucket.upload(path, blob, {
    contentType: blob.type,
    cacheControl: '31536000',
  });
  if (error) {
    const denied = /row-level security|unauthorized/i.test(error.message);
    throw new Error(explainError(denied ? { code: '42501' } : error));
  }
  return bucket.getPublicUrl(path).data.publicUrl;
}

export async function uploadImage(file) {
  if (!IMAGE_TYPES[file.type]) {
    throw new Error('Hanya foto JPG, PNG, atau WebP. Foto HEIC perlu diubah dulu.');
  }
  const blob = await shrink(file);
  return put('foto', blob, IMAGE_TYPES[blob.type]);
}

export async function uploadAudio(file) {
  const extension = file.name.split('.').pop().toLowerCase();
  const type = AUDIO_TYPES[extension];
  if (!type) throw new Error('Hanya berkas musik MP3 atau M4A.');
  // Tipe dari browser bisa berbeda (mis. audio/x-m4a) dan ditolak bucket.
  return put('musik', file.slice(0, file.size, type), extension);
}
