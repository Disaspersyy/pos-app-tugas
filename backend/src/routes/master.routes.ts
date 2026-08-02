import { Router } from 'express';
import {
  getCategories, createCategory,
  getSuppliers, createSupplier, updateSupplier, deleteSupplier,
  getCustomers, createCustomer, updateCustomer, deleteCustomer,
  getDashboardSummary,
} from '../controllers/master.controller';
import { verifyToken, isAdmin } from '../middlewares/auth.middleware';

const router = Router();

router.get('/dashboard/summary', verifyToken, getDashboardSummary);
router.get('/categories', verifyToken, getCategories);
router.post('/categories', verifyToken, isAdmin, createCategory);

router.get('/suppliers', verifyToken, getSuppliers);
router.post('/suppliers', verifyToken, isAdmin, createSupplier);

router.put('/suppliers/:id', verifyToken, isAdmin, updateSupplier);
router.delete('/suppliers/:id', verifyToken, isAdmin, deleteSupplier);

router.get('/customers', verifyToken, getCustomers);
router.post('/customers', verifyToken, createCustomer);
router.put('/customers/:id', verifyToken, updateCustomer);
router.delete('/customers/:id', verifyToken, isAdmin, deleteCustomer);

export default router;