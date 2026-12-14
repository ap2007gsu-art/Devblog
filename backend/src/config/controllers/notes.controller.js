import mongoose from "mongoose";
import { Notes } from "../models/notes.model.js";

const sendError = (res, error, operation) => {
  console.error(`Error ${operation}:`, error);
  const isValidationError = error?.name === "ValidationError";

  return res.status(isValidationError ? 400 : 500).json({
    success: false,
    message: isValidationError ? error.message : "Server error",
    data: null,
  });
};

const isValidNoteId = (id) => mongoose.isValidObjectId(id);

export const getAllNotes = async (_req, res) => {
  try {
    const notes = await Notes.find();
    return res.status(200).json({
      success: true,
      message: `${notes.length} notes found`,
      data: notes,
    });
  } catch (error) {
    return sendError(res, error, "getting notes");
  }
};

export const getNoteById = async (req, res) => {
  const { id } = req.params;
  if (!isValidNoteId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid note ID",
      data: null,
    });
  }

  try {
    const note = await Notes.findById(id);
    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Note found",
      data: note,
    });
  } catch (error) {
    return sendError(res, error, "getting note");
  }
};

export const createNote = async (req, res) => {
  const { title, content } = req.body || {};
  if (
    typeof title !== "string" ||
    !title.trim() ||
    typeof content !== "string" ||
    !content.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Title and content are required",
      data: null,
    });
  }

  try {
    const note = await Notes.create({ title, content });
    return res.status(201).json({
      success: true,
      message: "Note created",
      data: note,
    });
  } catch (error) {
    return sendError(res, error, "creating note");
  }
};

export const updateNote = async (req, res) => {
  const { id } = req.params;
  if (!isValidNoteId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid note ID",
      data: null,
    });
  }

  const { title, content } = req.body || {};
  if (title === undefined && content === undefined) {
    return res.status(400).json({
      success: false,
      message: "Provide a title or content to update",
      data: null,
    });
  }
  if (
    (title !== undefined && typeof title !== "string") ||
    (content !== undefined && typeof content !== "string")
  ) {
    return res.status(400).json({
      success: false,
      message: "Title and content must be strings",
      data: null,
    });
  }

  try {
    const note = await Notes.findById(id);
    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
        data: null,
      });
    }

    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;
    await note.save();

    return res.status(200).json({
      success: true,
      message: "Note updated",
      data: note,
    });
  } catch (error) {
    return sendError(res, error, "updating note");
  }
};
