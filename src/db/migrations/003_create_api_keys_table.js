exports.up = function(knex) {
  return knex.schema.createTable('api_keys', function(table) {
    table.increments('id').primary();
    table.integer('application_id').unsigned().references('id').inTable('applications').onDelete('CASCADE');
    table.string('key').unique().notNullable();
    table.string('name');
    table.boolean('is_active').defaultTo(true);
    table.timestamp('expires_at');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('revoked_at');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('api_keys');
};