import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';

export const getSettings = async (req: AuthRequest, res: Response) => {
  try {
    let settings = await prisma.storeSetting.findFirst();
    if (!settings) {
      settings = await prisma.storeSetting.create({
        data: { storeName: 'Toko Saya', taxPercentage: 0, pointsPerAmount: 10000 },
      });
    }
    res.json(settings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

export const updateSettings = async (req: AuthRequest, res: Response) => {
  try {
    const { storeName, address, phone, taxPercentage, receiptFooter, pointsPerAmount } = req.body;
    const existing = await prisma.storeSetting.findFirst();

    const settings = existing
      ? await prisma.storeSetting.update({
          where: { id: existing.id },
          data: { storeName, address, phone, taxPercentage, receiptFooter, pointsPerAmount },
        })
      : await prisma.storeSetting.create({
          data: { storeName, address, phone, taxPercentage, receiptFooter, pointsPerAmount },
        });

    res.json({ message: 'Pengaturan toko berhasil disimpan', settings });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};