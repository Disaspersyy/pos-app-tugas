import { Router } from 'express';
import { createTransaction, getTransactions, getTransactionById, voidTransaction } from '../controllers/transaction.controller';
import { verifyToken, isAdmin } from '../middlewares/auth.middleware';

const router = Router();

router.post('/', verifyToken, createTransaction);
router.get('/', verifyToken, getTransactions);
router.get('/:id', verifyToken, getTransactionById);
router.put('/:id/void', verifyToken, isAdmin, voidTransaction);

export default router;