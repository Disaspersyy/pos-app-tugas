import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().trim().min(1, 'Nama produk wajib diisi'),
  barcode: z.string().trim().optional().or(z.literal('')),
  sku: z.string().trim().optional().or(z.literal('')),
  categoryId: z.number().int().positive().nullable().optional(),
  supplierId: z.number().int().positive().nullable().optional(),
  purchasePrice: z.number().min(0, 'Harga beli tidak boleh negatif'),
  sellPrice: z.number().min(0, 'Harga jual tidak boleh negatif'),
  stock: z.number().int().min(0, 'Stok tidak boleh negatif'),
  minStock: z.number().int().min(0, 'Stok minimum tidak boleh negatif'),
  unit: z.string().trim().min(1, 'Satuan wajib diisi'),
  image: z.string().optional().or(z.literal('')),
});

export const updateProductSchema = createProductSchema.partial();