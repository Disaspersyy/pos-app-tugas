import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getCurrentSession = async (req: AuthRequest, res: Response) => {
  try {
    const session = await prisma.cashierSession.findFirst({
      where: { userId: req.user!.id, status: 'OPEN' },
    });
    res.json(session);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

export const openSession = async (req: AuthRequest, res: Response) => {
  try {
    const { openingCash, note } = req.body as { openingCash: number; note?: string };

    const existing = await prisma.cashierSession.findFirst({
      where: { userId: req.user!.id, status: 'OPEN' },
    });
    if (existing) {
      return res.status(400).json({ message: 'Anda masih punya sesi kasir yang belum ditutup' });
    }

    const session = await prisma.cashierSession.create({
      data: { userId: req.user!.id, openingCash, note },
    });

    res.status(201).json({ message: 'Kas berhasil dibuka', session });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

export const closeSession = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { closingCash, note } = req.body as { closingCash: number; note?: string };

    const session = await prisma.cashierSession.findUnique({ where: { id } });
    if (!session) {
      return res.status(404).json({ message: 'Sesi kasir tidak ditemukan' });
    }
    if (session.userId !== req.user!.id) {
      return res.status(403).json({ message: 'Anda tidak bisa menutup sesi kasir milik orang lain' });
    }
    if (session.status === 'CLOSED') {
      return res.status(400).json({ message: 'Sesi kasir ini sudah ditutup sebelumnya' });
    }

    const cashTransactions = await prisma.transaction.findMany({
      where: { sessionId: id, paymentMethod: 'CASH', status: 'COMPLETED' },
    });

    const totalCashSales = cashTransactions.reduce((sum, t) => sum + Number(t.total), 0);
    const expectedCash = Number(session.openingCash) + totalCashSales;
    const difference = closingCash - expectedCash;

    const updated = await prisma.cashierSession.update({
      where: { id },
      data: {
        closingCash,
        expectedCash,
        difference,
        note: note || session.note,
        status: 'CLOSED',
        closedAt: new Date(),
      },
    });

    res.json({ message: 'Kas berhasil ditutup', session: updated });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

export const getSessions = async (req: AuthRequest, res: Response) => {
  try {
    const sessions = await prisma.cashierSession.findMany({
      include: { user: { select: { name: true } } },
      orderBy: { openedAt: 'desc' },
    });
    res.json(sessions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};