/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("bookings", function (table) {
    table.bigIncrements("id").primary();
    table.string("customer_name", 255).notNullable();
    table.string("customer_email", 255).notNullable();
    table.date("booking_date").notNullable();
    table
      .enum("booking_type", ["FULL_DAY", "HALF_DAY", "CUSTOM"])
      .notNullable();
    table.enum("booking_slot", ["FIRST_HALF", "SECOND_HALF"]).nullable();
    table.time("start_time").notNullable();
    table.time("end_time").notNullable();
    table.timestamp("created_at").defaultTo(knex.fn.now());

    table.index(["booking_date"], "idx_bookings_date");
    table.index(
      ["booking_date", "start_time", "end_time"],
      "idx_bookings_date_time"
    );
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTable("bookings");
};
