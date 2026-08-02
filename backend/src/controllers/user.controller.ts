import { Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';
import { Role } from '../generated/prisma/client';

const isPasswordStrong = (password: string) =>
  password.length >= 8 && /[a-zA-Z]/.test(password) && /[0-9]/.test(password);

export const getUsers = async (req: AuthRequest, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, username: true, email: true, role: true, isActive: true, createdAt: true },
      orderBy: { name: 'asc' },
    });
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

export const createUser = async (req: AuthRequest, res: Response) => {
  try {
    const { name, username, password, role } = req.body as { name: string; username: string; password: string; role?: Role };

    if (!isPasswordStrong(password)) {
      return res.status(400).json({ message: 'Password minimal 8 karakter dan harus mengandung huruf serta angka' });
    }

    const existing = await prisma.user.findUnique({ where: { username } });
    if (existing) {
      return res.status(400).json({ message: 'Username sudah dipakai' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, username, password: hashedPassword, role: role || 'KASIR' },
    });

    res.status(201).json({
      message: 'Pengguna berhasil dibuat',
      user: { id: user.id, name: user.name, username: user.username, role: user.role, isActive: user.isActive },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

export const updateUser = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { name, role, isActive, password } = req.body as { name?: string; role?: Role; isActive?: boolean; password?: string };

    if (password && !isPasswordStrong(password)) {
      return res.status(400).json({ message: 'Password minimal 8 karakter dan harus mengandung huruf serta angka' });
    }

    const data: { name?: string; role?: Role; isActive?: boolean; password?: string } = {};
    if (name !== undefined) data.name = name;
    if (role !== undefined) data.role = role;
    if (isActive !== undefined) data.isActive = isActive;
    if (password) data.password = await bcrypt.hash(password, 10);

    const user = await prisma.user.update({ where: { id }, data });
    res.json({
      message: 'Pengguna berhasil diupdate',
      user: { id: user.id, name: user.name, username: user.username, role: user.role, isActive: user.isActive },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};