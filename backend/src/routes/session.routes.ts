import { Router } from 'express';
import { getCurrentSession, openSession, closeSession, getSessions } from '../controllers/session.controller';
import { verifyToken, isAdmin } from '../middlewares/auth.middleware';

const router = Router();

router.get('/current', verifyToken, getCurrentSession);
router.post('/open', verifyToken, openSession);
router.put('/:id/close', verifyToken, closeSession);
router.get('/', verifyToken, isAdmin, getSessions);

export default router;