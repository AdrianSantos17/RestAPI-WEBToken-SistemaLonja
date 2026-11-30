import { Router } from 'express';
import rutaProteger from "../middleware/protegerRutas.js";
import {
  listar, formularioCrear, crear, formularioEditar, actualizar, eliminar
} from "../controllers/especieController.js";

const router = Router();
router.use(rutaProteger);
router.get("/", listar);
router.get("/nuevo", formularioCrear);
router.post("/", crear);
router.get("/:id/editar", formularioEditar);
router.put("/:id", actualizar);
router.delete("/:id", eliminar);
router.post("/:id/eliminar", eliminar);

export default router;
