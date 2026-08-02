import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';
import { Prisma, TxStatus } from '../generated/prisma/client';

interface CartItem {
  productId: number;
  qty: number;
}

export const createTransaction = async (req: AuthRequest, res: Response) => {
  try {
    const { items, customerId, discount, taxPercentage, paymentMethod, paidAmount } = req.body as {
      items: CartItem[];
      customerId?: number;
      discount?: number;
      taxPercentage?: number;
      paymentMethod: 'CASH' | 'QRIS' | 'TRANSFER' | 'CARD';
      paidAmount: number;
    };

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Keranjang belanja kosong' });
    }

    const activeSession = await prisma.cashierSession.findFirst({
      where: { userId: req.user!.id, status: 'OPEN' },
    });
    if (!activeSession) {
      return res.status(400).json({ message: 'Anda belum membuka sesi kasir. Buka kas terlebih dahulu.' });
    }

    const productIds = items.map((item) => item.productId);
    const products = await prisma.product.findMany({ where: { id: { in: productIds } } });

    for (const item of items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) {
        return res.status(404).json({ message: `Produk dengan ID ${item.productId} tidak ditemukan` });
      }
      if (product.stock < item.qty) {
        return res.status(400).json({ message: `Stok ${product.name} tidak cukup (sisa ${product.stock})` });
      }
    }

    let subtotal = 0;
    const detailsData = items.map((item) => {
      const product = products.find((p) => p.id === item.productId)!;
      const price = Number(product.sellPrice);
      const itemSubtotal = price * item.qty;
      subtotal += itemSubtotal;
      return {
        productId: product.id,
        productName: product.name,
        price,
        qty: item.qty,
        discount: 0,
        subtotal: itemSubtotal,
      };
    });

    const disc = discount || 0;
    const taxPct = taxPercentage || 0;
    const tax = ((subtotal - disc) * taxPct) / 100;
    const total = subtotal - disc + tax;

    if (paymentMethod === 'CASH' && paidAmount < total) {
      return res.status(400).json({ message: 'Uang yang dibayarkan kurang dari total belanja' });
    }

    const changeAmount = paymentMethod === 'CASH' ? paidAmount - total : 0;
    const transactionCode = `TRX${Date.now()}`;

    const storeSettings = await prisma.storeSetting.findFirst();
    const pointsPerAmount = storeSettings?.pointsPerAmount || 10000;
    const pointsEarned = customerId ? Math.floor(total / pointsPerAmount) : 0;

    const result = await prisma.$transaction(async (tx) => {
      const transaction = await tx.transaction.create({
        data: {
          transactionCode,
          userId: req.user!.id,
          customerId: customerId || null,
          sessionId: activeSession.id,
          subtotal,
          discount: disc,
          tax,
          total,
          paymentMethod,
          paidAmount: paymentMethod === 'CASH' ? paidAmount : total,
          changeAmount,
          pointsEarned,
          details: { create: detailsData },
        },
        include: { details: true },
      });

      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.qty } },
        });

        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            type: 'OUT',
            quantity: item.qty,
            reference: transactionCode,
            note: 'Penjualan kasir',
            createdBy: req.user!.id,
          },
        });
      }

      if (customerId && pointsEarned > 0) {
        await tx.customer.update({
          where: { id: customerId },
          data: { points: { increment: pointsEarned } },
        });
      }

      return transaction;
    });

    res.status(201).json({ message: 'Transaksi berhasil', transaction: result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

export const getTransactions = async (req: AuthRequest, res: Response) => {
  try {
    const { startDate, endDate, status, page, limit } = req.query as {
      startDate?: string; endDate?: string; status?: string; page?: string; limit?: string;
    };
    const where: Prisma.TransactionWhereInput = {};

    if (startDate && endDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      where.createdAt = { gte: start, lte: end };
    }

    if (status) {
      where.status = status as TxStatus;
    }

    if (!page) {
      const transactions = await prisma.transaction.findMany({
        where,
        include: { details: true, user: { select: { name: true } }, customer: true },
        orderBy: { createdAt: 'desc' },
      });
      return res.json(transactions);
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Number(limit) || 10);
    const skip = (pageNum - 1) * limitNum;

    const [data, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: { details: true, user: { select: { name: true } }, customer: true },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
      }),
      prisma.transaction.count({ where }),
    ]);

    res.json({ data, total, page: pageNum, totalPages: Math.max(1, Math.ceil(total / limitNum)) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

export const getTransactionById = async (req: AuthRequest, res: Response) => {
  const id = Number(req.params.id);
  const transaction = await prisma.transaction.findUnique({
    where: { id },
    include: { details: true, user: { select: { name: true } }, customer: true },
  });
  if (!transaction) return res.status(404).json({ message: 'Transaksi tidak ditemukan' });
  res.json(transaction);
};

export const voidTransaction = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { reason } = req.body as { reason?: string };

    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: { details: true },
    });

    if (!transaction) {
      return res.status(404).json({ message: 'Transaksi tidak ditemukan' });
    }
    if (transaction.status === 'VOID') {
      return res.status(400).json({ message: 'Transaksi ini sudah dibatalkan sebelumnya' });
    }

    await prisma.$transaction(async (tx) => {
      await tx.transaction.update({
        where: { id },
        data: { status: 'VOID' },
      });

      for (const detail of transaction.details) {
        await tx.product.update({
          where: { id: detail.productId },
          data: { stock: { increment: detail.qty } },
        });

        await tx.stockMovement.create({
          data: {
            productId: detail.productId,
            type: 'IN',
            quantity: detail.qty,
            reference: transaction.transactionCode,
            note: reason ? `Void transaksi: ${reason}` : 'Void transaksi',
            createdBy: req.user!.id,
          },
        });
      }

      if (transaction.customerId && transaction.pointsEarned > 0) {
        await tx.customer.update({
          where: { id: transaction.customerId },
          data: { points: { decrement: transaction.pointsEarned } },
        });
      }
    });

    res.json({ message: 'Transaksi berhasil dibatalkan, stok telah dikembalikan' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};