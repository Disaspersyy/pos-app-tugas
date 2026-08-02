import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';
import { Prisma } from '../generated/prisma/client';
import cloudinary from '../lib/cloudinary';

export const getProducts = async (req: AuthRequest, res: Response) => {
  try {
    const { page, limit } = req.query as { page?: string; limit?: string };

    if (!page) {
      const products = await prisma.product.findMany({
        include: { category: true, supplier: true },
        orderBy: { name: 'asc' },
      });
      return res.json(products);
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Number(limit) || 10);
    const skip = (pageNum - 1) * limitNum;

    const [data, total] = await Promise.all([
      prisma.product.findMany({
        include: { category: true, supplier: true },
        orderBy: { name: 'asc' },
        skip,
        take: limitNum,
      }),
      prisma.product.count(),
    ]);

    res.json({ data, total, page: pageNum, totalPages: Math.max(1, Math.ceil(total / limitNum)) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

export const getProductByBarcode = async (req: AuthRequest, res: Response) => {
  try {
    const barcode = req.params.barcode as string;
    const product = await prisma.product.findUnique({ where: { barcode } });
    if (!product) return res.status(404).json({ message: 'Produk tidak ditemukan' });
    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

export const createProduct = async (req: AuthRequest, res: Response) => {
  try {
    const { barcode, sku, name, categoryId, supplierId, purchasePrice, sellPrice, stock, minStock, unit, image } = req.body;
    const product = await prisma.product.create({
      data: { barcode, sku, name, categoryId, supplierId, purchasePrice, sellPrice, stock, minStock, unit, image },
    });
    res.status(201).json({ message: 'Produk berhasil ditambahkan', product });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

export const updateProduct = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const product = await prisma.product.update({
      where: { id: Number(id) },
      data: req.body,
    });
    res.json({ message: 'Produk berhasil diupdate', product });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

export const deleteProduct = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.product.delete({ where: { id: Number(id) } });
    res.json({ message: 'Produk berhasil dihapus' });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
      return res.status(400).json({ message: 'Produk tidak bisa dihapus karena sudah pernah terjual (ada di riwayat transaksi)' });
    }
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

export const uploadImage = async (req: AuthRequest, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Tidak ada file yang diunggah' });
  }

  try {
    // 1. Ubah file jadi format Base64 Data URI
    const fileBase64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;

    // 2. Tembak langsung REST API Cloudinary pakai fetch (bypass SDK yang suka timeout)
    const response = await fetch(`https://api.cloudinary.com/v1_1/ao3norsc/image/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        file: fileBase64,
        upload_preset: 'kasir_preset',
      }),
    });

    const data = await response.json();

    if (data.secure_url) {
      return res.json({ imageUrl: data.secure_url });
    } else {
      console.error('Cloudinary API Error:', data);
      return res.status(400).json({ message: 'Gagal mengunggah foto ke cloud' });
    }
  } catch (error) {
    console.error('Fetch Error:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan server saat upload' });
  }
};