const db = require('../config/db');

function mapLibro(row) {
  if (!row) return null;
  return {
    ...row,
    available: Boolean(row.available)
  };
}

async function getAll() {
  const rows = await db('libros').select('*');
  return rows.map(mapLibro);
}

async function getById(id) {
  const row = await db('libros').where({ id }).first();
  return mapLibro(row);
}

async function create({ titulo, autor }) {
  const [id] = await db('libros').insert({
    titulo: titulo.trim(),
    autor: autor.trim(),
    available: 1
  });
  return getById(id);
}

async function update(id, { titulo, autor, available }) {
  const existing = await db('libros').where({ id }).first();
  if (!existing) return null;

  const updates = {};
  if (titulo !== undefined) updates.titulo = titulo.trim();
  if (autor !== undefined) updates.autor = autor.trim();
  if (available !== undefined) updates.available = available ? 1 : 0;

  if (Object.keys(updates).length > 0) {
    await db('libros').where({ id }).update(updates);
  }

  return getById(id);
}

async function remove(id) {
  return db('libros').where({ id }).del();
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove
};
