import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';

interface PurchaseItem {
  productId: number;
  quantity: number;
  purchasePrice: number;
}

export const createPurchase = async (req: AuthRequest, res: Response) => {
  try {
    const { supplierId, items, note } = req.body as {
      supplierId: number;
      items: PurchaseItem[];
      note?: string;
    };

    const productIds = items.map((item) => item.productId);
    const products = await prisma.product.findMany({ where: { id: { in: productIds } } });

    for (const item of items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) {
        return res.status(404).json({ message: `Produk dengan ID ${item.productId} tidak ditemukan` });
      }
    }

    let totalAmount = 0;
    const detailsData = items.map((item) => {
      const product = products.find((p) => p.id === item.productId)!;
      const subtotal = item.purchasePrice * item.quantity;
      totalAmount += subtotal;
      return {
        productId: product.id,
        productName: product.name,
        quantity: item.quantity,
        purchasePrice: item.purchasePrice,
        subtotal,
      };
    });

    const purchaseCode = `PO${Date.now()}`;

    const result = await prisma.$transaction(async (tx) => {
      const purchase = await tx.purchase.create({
        data: {
          purchaseCode,
          supplierId,
          userId: req.user!.id,
          totalAmount,
          note: note || null,
          details: { create: detailsData },
        },
        include: { details: true, supplier: true },
      });

      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { increment: item.quantity },
            purchasePrice: item.purchasePrice,
          },
        });

        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            type: 'IN',
            quantity: item.quantity,
            reference: purchaseCode,
            note: 'Pembelian dari supplier',
            createdBy: req.user!.id,
          },
        });
      }

      return purchase;
    });

    res.status(201).json({ message: 'Pembelian berhasil dicatat, stok telah diperbarui', purchase: result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

export const getPurchases = async (req: AuthRequest, res: Response) => {
  try {
    const { page, limit } = req.query as { page?: string; limit?: string };

    if (!page) {
      const purchases = await prisma.purchase.findMany({
        include: { details: true, supplier: true, user: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
      });
      return res.json(purchases);
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Number(limit) || 10);
    const skip = (pageNum - 1) * limitNum;

    const [data, total] = await Promise.all([
      prisma.purchase.findMany({
        include: { details: true, supplier: true, user: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
      }),
      prisma.purchase.count(),
    ]);

    res.json({ data, total, page: pageNum, totalPages: Math.max(1, Math.ceil(total / limitNum)) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};