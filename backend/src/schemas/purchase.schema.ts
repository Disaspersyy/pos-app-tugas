import { z } from 'zod';

export const createPurchaseSchema = z.object({
  supplierId: z.number().int().positive('Supplier wajib dipilih'),
  note: z.string().trim().optional().or(z.literal('')),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().min(1, 'Jumlah minimal 1'),
        purchasePrice: z.number().min(0, 'Harga beli tidak boleh negatif'),
      })
    )
    .min(1, 'Daftar barang tidak boleh kosong'),
});