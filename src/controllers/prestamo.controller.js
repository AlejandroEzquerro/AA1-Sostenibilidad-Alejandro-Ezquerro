const prestamoService = require('../services/prestamo.service');

function parseId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) return null;
  return id;
}

async function getAll(req, res, next) {
  try {
    const prestamos = await prestamoService.getAll();
    res.status(200).json(prestamos);
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'ID inválido' });

    const prestamo = await prestamoService.getById(id);
    if (!prestamo) return res.status(404).json({ error: 'Préstamo no encontrado' });

    res.status(200).json(prestamo);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const { libro_id, usuario_id } = req.body || {};
    const libroId = parseId(libro_id);
    const usuarioId = parseId(usuario_id);

    if (!libroId || !usuarioId) {
      return res.status(400).json({ error: 'Los campos libro_id y usuario_id deben ser IDs numéricos válidos' });
    }

    const created = await prestamoService.create({ libro_id: libroId, usuario_id: usuarioId });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'ID inválido' });

    const { returned } = req.body || {};
    if (returned !== undefined && returned !== true) {
      return res.status(400).json({ error: 'Solo se admite marcar returned: true' });
    }

    const updated = await prestamoService.markReturned(id);
    if (!updated) return res.status(404).json({ error: 'Préstamo no encontrado' });

    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'ID inválido' });

    const deleted = await prestamoService.remove(id);
    if (!deleted) return res.status(404).json({ error: 'Préstamo no encontrado' });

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
