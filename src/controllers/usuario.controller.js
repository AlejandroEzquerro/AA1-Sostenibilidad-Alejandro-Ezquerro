const usuarioService = require('../services/usuario.service');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) return null;
  return id;
}

async function getAll(req, res, next) {
  try {
    const usuarios = await usuarioService.getAll();
    res.status(200).json(usuarios);
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'ID inválido' });

    const usuario = await usuarioService.getById(id);
    if (!usuario) return res.status(404).json({ error: 'Socio no encontrado' });

    res.status(200).json(usuario);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const { nombre, email } = req.body || {};
    if (typeof nombre !== 'string' || !nombre.trim() || typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ error: 'Los campos nombre y email son obligatorios' });
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({ error: 'El formato del email no es válido' });
    }

    const created = await usuarioService.create({ nombre, email });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'ID inválido' });

    const { nombre, email } = req.body || {};
    if (nombre === undefined && email === undefined) {
      return res.status(400).json({ error: 'Debe proporcionar al menos un campo para actualizar' });
    }
    if (nombre !== undefined && (typeof nombre !== 'string' || !nombre.trim())) {
      return res.status(400).json({ error: 'El campo nombre no puede estar vacío' });
    }
    if (email !== undefined && (typeof email !== 'string' || !email.trim())) {
      return res.status(400).json({ error: 'El campo email no puede estar vacío' });
    }
    if (email !== undefined && !EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({ error: 'El formato del email no es válido' });
    }

    const updated = await usuarioService.update(id, { nombre, email });
    if (!updated) return res.status(404).json({ error: 'Socio no encontrado' });

    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'ID inválido' });

    const deleted = await usuarioService.remove(id);
    if (!deleted) return res.status(404).json({ error: 'Socio no encontrado' });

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
