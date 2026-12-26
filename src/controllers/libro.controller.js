const libroService = require('../services/libro.service');

function parseId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) return null;
  return id;
}

async function getAll(req, res, next) {
  try {
    const libros = await libroService.getAll();
    res.status(200).json(libros);
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'ID inválido' });

    const libro = await libroService.getById(id);
    if (!libro) return res.status(404).json({ error: 'Libro no encontrado' });

    res.status(200).json(libro);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const { titulo, autor } = req.body || {};
    if (typeof titulo !== 'string' || !titulo.trim() || typeof autor !== 'string' || !autor.trim()) {
      return res.status(400).json({ error: 'Los campos titulo y autor son obligatorios' });
    }

    const created = await libroService.create({ titulo, autor });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'ID inválido' });

    const { titulo, autor, available } = req.body || {};
    if (titulo === undefined && autor === undefined && available === undefined) {
      return res.status(400).json({ error: 'Debe proporcionar al menos un campo para actualizar' });
    }
    if (titulo !== undefined && (typeof titulo !== 'string' || !titulo.trim())) {
      return res.status(400).json({ error: 'El campo titulo no puede estar vacío' });
    }
    if (autor !== undefined && (typeof autor !== 'string' || !autor.trim())) {
      return res.status(400).json({ error: 'El campo autor no puede estar vacío' });
    }
    if (available !== undefined && typeof available !== 'boolean') {
      return res.status(400).json({ error: 'El campo available debe ser booleano' });
    }

    const updated = await libroService.update(id, { titulo, autor, available });
    if (!updated) return res.status(404).json({ error: 'Libro no encontrado' });

    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'ID inválido' });

    const deleted = await libroService.remove(id);
    if (!deleted) return res.status(404).json({ error: 'Libro no encontrado' });

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove
};
