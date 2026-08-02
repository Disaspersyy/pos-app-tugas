import { Router } from 'express';
import { getProducts, getProductByBarcode, createProduct, updateProduct, deleteProduct, uploadImage } from '../controllers/product.controller';
import { verifyToken, isAdmin } from '../middlewares/auth.middleware';
import { uploadProductImage } from '../middlewares/upload.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createProductSchema, updateProductSchema } from '../schemas/product.schemas';

const router = Router();

router.get('/', verifyToken, getProducts);
router.get('/barcode/:barcode', verifyToken, getProductByBarcode);
router.post('/', verifyToken, isAdmin, validate(createProductSchema), createProduct);
router.put('/:id', verifyToken, isAdmin, validate(updateProductSchema), updateProduct);
router.delete('/:id', verifyToken, isAdmin, deleteProduct);
router.post('/upload', verifyToken, isAdmin, uploadProductImage.single('image'), uploadImage);

export default router;