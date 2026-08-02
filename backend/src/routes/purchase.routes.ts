import { Router } from 'express';
import { createPurchase, getPurchases } from '../controllers/purchase.controller';
import { verifyToken, isAdmin } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createPurchaseSchema } from '../schemas/purchase.schema';

const router = Router();

router.get('/', verifyToken, getPurchases);
router.post('/', verifyToken, isAdmin, validate(createPurchaseSchema), createPurchase);

export default router;