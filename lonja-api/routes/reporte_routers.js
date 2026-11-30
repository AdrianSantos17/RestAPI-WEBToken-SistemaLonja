import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { reporteDiario } from '../controllers/reporteController.js';
const router = Router();
router.use(requireAuth);
router.get('/', reporteDiario);
export default router;
