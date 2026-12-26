exports.up = function (knex) {
  return knex.schema.createTable('libros', (table) => {
    table.increments('id');
    table.string('titulo').notNullable();
    table.string('autor').notNullable();
    table.integer('available').defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('libros');
};
