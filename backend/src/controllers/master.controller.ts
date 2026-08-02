import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';
import { Prisma } from '../generated/prisma/client';

// ===== KATEGORI =====
export const getCategories = async (req: AuthRequest, res: Response) => {
  try {
    const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });
    res.json(categories);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

export const createCategory = async (req: AuthRequest, res: Response) => {
  try {
    const { name, description } = req.body;
    const category = await prisma.category.create({ data: { name, description } });
    res.status(201).json({ message: 'Kategori berhasil ditambahkan', category });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

// ===== SUPPLIER =====
export const getSuppliers = async (req: AuthRequest, res: Response) => {
  try {
    const suppliers = await prisma.supplier.findMany({ orderBy: { name: 'asc' } });
    res.json(suppliers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

export const createSupplier = async (req: AuthRequest, res: Response) => {
  try {
    const { name, contactPerson, phone, email, address } = req.body;
    const supplier = await prisma.supplier.create({ data: { name, contactPerson, phone, email, address } });
    res.status(201).json({ message: 'Supplier berhasil ditambahkan', supplier });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

export const updateSupplier = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const supplier = await prisma.supplier.update({ where: { id }, data: req.body });
    res.json({ message: 'Supplier berhasil diupdate', supplier });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

export const deleteSupplier = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    await prisma.supplier.delete({ where: { id } });
    res.json({ message: 'Supplier berhasil dihapus' });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
      return res.status(400).json({ message: 'Supplier tidak bisa dihapus karena masih dipakai oleh produk yang ada' });
    }
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

// ===== PELANGGAN =====
export const getCustomers = async (req: AuthRequest, res: Response) => {
  try {
    const customers = await prisma.customer.findMany({ orderBy: { name: 'asc' } });
    res.json(customers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

export const createCustomer = async (req: AuthRequest, res: Response) => {
  try {
    const { name, phone, email, address } = req.body;
    const customer = await prisma.customer.create({ data: { name, phone, email, address } });
    res.status(201).json({ message: 'Pelanggan berhasil ditambahkan', customer });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

export const updateCustomer = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const customer = await prisma.customer.update({ where: { id }, data: req.body });
    res.json({ message: 'Pelanggan berhasil diupdate', customer });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

export const deleteCustomer = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    await prisma.customer.delete({ where: { id } });
    res.json({ message: 'Pelanggan berhasil dihapus' });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
      return res.status(400).json({ message: 'Pelanggan tidak bisa dihapus karena masih punya riwayat transaksi' });
    }
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

// ===== DASHBOARD =====
export const getDashboardSummary = async (req: AuthRequest, res: Response) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const startOfYesterday = new Date(startOfToday);
    startOfYesterday.setDate(startOfYesterday.getDate() - 1);

    const todayTransactions = await prisma.transaction.findMany({
      where: { createdAt: { gte: startOfToday }, status: 'COMPLETED' },
      include: { details: true },
    });

    const yesterdayTransactions = await prisma.transaction.findMany({
      where: { createdAt: { gte: startOfYesterday, lt: startOfToday }, status: 'COMPLETED' },
      include: { details: true },
    });

    const totalSalesToday = todayTransactions.reduce((sum, t) => sum + Number(t.total), 0);
    const itemsSoldToday = todayTransactions.reduce(
      (sum, t) => sum + t.details.reduce((s, d) => s + d.qty, 0),
      0
    );

    const totalSalesYesterday = yesterdayTransactions.reduce((sum, t) => sum + Number(t.total), 0);
    const itemsSoldYesterday = yesterdayTransactions.reduce(
      (sum, t) => sum + t.details.reduce((s, d) => s + d.qty, 0),
      0
    );

    const totalProducts = await prisma.product.count({ where: { isActive: true } });

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const recentChartTransactions = await prisma.transaction.findMany({
      where: { createdAt: { gte: sevenDaysAgo }, status: 'COMPLETED' },
      select: { createdAt: true, total: true },
    });

    const chartMap: Record<string, number> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      chartMap[d.toISOString().split('T')[0]] = 0;
    }
    recentChartTransactions.forEach((t) => {
      const key = t.createdAt.toISOString().split('T')[0];
      if (chartMap[key] !== undefined) chartMap[key] += Number(t.total);
    });

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    const recentDetails = await prisma.transactionDetail.findMany({
      where: { transaction: { createdAt: { gte: thirtyDaysAgo }, status: 'COMPLETED' } },
      select: { productId: true, productName: true, qty: true, subtotal: true },
    });

    const productSalesMap: Record<number, { productName: string; qtySold: number; revenue: number }> = {};
    recentDetails.forEach((d) => {
      if (!productSalesMap[d.productId]) {
        productSalesMap[d.productId] = { productName: d.productName, qtySold: 0, revenue: 0 };
      }
      productSalesMap[d.productId].qtySold += d.qty;
      productSalesMap[d.productId].revenue += Number(d.subtotal);
    });

    const topProducts = Object.values(productSalesMap)
      .sort((a, b) => b.qtySold - a.qtySold)
      .slice(0, 5);
      const paymentTransactions = await prisma.transaction.findMany({
      where: { createdAt: { gte: thirtyDaysAgo }, status: 'COMPLETED' },
      select: { paymentMethod: true, total: true },
    });

    const paymentMap: Record<string, { total: number; count: number }> = {};
    paymentTransactions.forEach((t) => {
      if (!paymentMap[t.paymentMethod]) paymentMap[t.paymentMethod] = { total: 0, count: 0 };
      paymentMap[t.paymentMethod].total += Number(t.total);
      paymentMap[t.paymentMethod].count += 1;
    });

    const paymentBreakdown = Object.entries(paymentMap).map(([method, stats]) => ({
      method,
      total: stats.total,
      count: stats.count,
    }));

    const lowStockCount = await prisma.product.count({ where: { isActive: true, stock: { lt: 10 } } });
    const lowStockProducts = await prisma.product.findMany({
      where: { isActive: true, stock: { lt: 10 } },
      select: { id: true, name: true, stock: true, unit: true },
      orderBy: { stock: 'asc' },
      take: 8,
    });

    const recentTransactions = await prisma.transaction.findMany({
      take: 6,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { name: true } } },
    });

    res.json({
      totalSalesToday,
      itemsSoldToday,
      totalSalesYesterday,
      itemsSoldYesterday,
      totalProducts,
      lowStockCount,
      chartData: Object.entries(chartMap).map(([date, total]) => ({ date, total })),
      topProducts,
      paymentBreakdown,
      lowStockProducts,
      recentTransactions: recentTransactions.map((t) => ({
        id: t.id,
        transactionCode: t.transactionCode,
        createdAt: t.createdAt,
        total: t.total,
        status: t.status,
        cashierName: t.user.name,
      })),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};