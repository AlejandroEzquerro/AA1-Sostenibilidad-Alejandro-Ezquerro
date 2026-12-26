exports.up = function (knex) {
  return knex.schema.createTable('prestamos', (table) => {
    table.increments('id');
    table
      .integer('libro_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('libros')
      .onDelete('CASCADE');
    table
      .integer('usuario_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('usuarios')
      .onDelete('CASCADE');
    table.integer('returned').defaultTo(0);
    table.timestamp('prestamo_date').defaultTo(knex.fn.now());
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('prestamos');
};
