import { Router } from 'express';
import {
  login,
  credenciales,
  principal,
  cerrarSesion
} from "../controllers/loginController.js";
import rutaProteger from "../middleware/protegerRutas.js";

const router = Router();

router.get("/", login);
router.post("/credenciales", credenciales);
router.get("/inicio", rutaProteger, principal);
router.post("/cerrarsesion", rutaProteger, cerrarSesion);

export default router;
