import { Router } from 'express';
import rutaProteger from "../middleware/protegerRutas.js";
import { reporteDiario } from "../controllers/reporteController.js";

const router = Router();
router.use(rutaProteger);
router.get("/", reporteDiario);

export default router;
