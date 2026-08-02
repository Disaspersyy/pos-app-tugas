import multer from 'multer';

// Sebelumnya file disimpan ke folder lokal (diskStorage). Sekarang cukup ditampung
// sementara di memori (memoryStorage) — dari situ langsung kita "lempar" ke Cloudinary,
// gak pernah nyentuh disk server sama sekali.
const storage = multer.memoryStorage();

const fileFilter = (req: Express.Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Format file harus JPG, PNG, atau WEBP'));
  }
};

export const uploadProductImage = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 },
});