import { Router } from "express";
import {
  createNote,
  getAllNotes,
  getNoteById,
  updateNote,
} from "../controllers/notes.controller.js";

const router = Router();

router.get("/", getAllNotes);
router.get("/:id", getNoteById);
router.post("/", createNote);
router.put("/:id", updateNote);

export default router;
