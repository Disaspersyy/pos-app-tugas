import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import path from 'path';
import authRoutes from './routes/auth.routes';
import productRoutes from './routes/products.routes';
import masterRoutes from './routes/master.routes';
import transactionRoutes from './routes/transaction.routes';
import userRoutes from './routes/user.routes';
import settingsRoutes from './routes/settings.routes';
import sessionRoutes from './routes/session.routes';
import purchaseRoutes from './routes/purchase.routes';
import { errorHandler } from './middlewares/error-handler.middleware';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(cookieParser());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api', masterRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/users', userRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/purchases', purchaseRoutes);

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'POS API is running' });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});