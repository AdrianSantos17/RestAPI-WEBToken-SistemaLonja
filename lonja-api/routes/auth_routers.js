import { Router } from 'express';
import { login, confirmarCuenta } from '../controllers/authController.js';
const router = Router();
router.post('/login', login);
router.get('/confirmar/:token', confirmarCuenta);
// Registro exclusivo del administrador
export default router;
