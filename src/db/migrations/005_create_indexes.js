exports.up = function(knex) {
  return knex.schema
    .raw('CREATE INDEX events_application_id_idx ON events(application_id)')
    .raw('CREATE INDEX events_event_type_idx ON events(event_type)')
    .raw('CREATE INDEX events_timestamp_idx ON events(timestamp)')
    .raw('CREATE INDEX events_device_type_idx ON events(device_type)')
    .raw('CREATE INDEX api_keys_key_idx ON api_keys(key)')
    .raw('CREATE INDEX api_keys_application_id_idx ON api_keys(application_id)');
};

exports.down = function(knex) {
  return knex.schema
    .raw('DROP INDEX IF EXISTS events_application_id_idx')
    .raw('DROP INDEX IF EXISTS events_event_type_idx')
    .raw('DROP INDEX IF EXISTS events_timestamp_idx')
    .raw('DROP INDEX IF EXISTS events_device_type_idx')
    .raw('DROP INDEX IF EXISTS api_keys_key_idx')
    .raw('DROP INDEX IF EXISTS api_keys_application_id_idx');
};