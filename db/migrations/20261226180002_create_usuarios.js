exports.up = function (knex) {
  return knex.schema.createTable('usuarios', (table) => {
    table.increments('id');
    table.string('nombre').notNullable();
    table.string('email').notNullable().unique();
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('usuarios');
};
