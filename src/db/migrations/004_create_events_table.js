exports.up = function(knex) {
  return knex.schema.createTable('events', function(table) {
    table.increments('id').primary();
    table.integer('application_id').unsigned().references('id').inTable('applications').onDelete('CASCADE');
    table.integer('api_key_id').unsigned().references('id').inTable('api_keys').onDelete('SET NULL');
    table.string('event_type').notNullable();
    table.text('url');
    table.text('referrer');
    table.string('device_type');
    table.string('ip_address', 45); // Supports IPv6
    table.text('user_agent');
    table.timestamp('timestamp').notNullable();
    table.jsonb('metadata');
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('events');
};