"use strict";

/**
 * Presupuestos (uno por orden) y sus ítems (repuestos usados).
 * La FK presupuestos.orden_id → ordenes.id la agrega la migración de órdenes,
 * porque esa tabla todavía no existe.
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("presupuestos", {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      orden_id: { type: Sequelize.INTEGER, allowNull: false, unique: true },
      mano_de_obra: { type: Sequelize.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      total: { type: Sequelize.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      estado: {
        type: Sequelize.ENUM("pendiente", "aprobado", "rechazado"),
        allowNull: false,
        defaultValue: "pendiente",
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn("NOW") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn("NOW") },
    });

    await queryInterface.createTable("presupuesto_items", {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      presupuesto_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: "presupuestos", key: "id" },
        onDelete: "CASCADE", // si se borra el presupuesto, se borran sus ítems
      },
      repuesto_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: "repuestos", key: "id" },
        onDelete: "RESTRICT", // no se puede borrar un repuesto usado en un presupuesto
      },
      cantidad: { type: Sequelize.INTEGER, allowNull: false },
      costo_unitario: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
    });

    // Un mismo repuesto no se repite dentro de un presupuesto.
    await queryInterface.addConstraint("presupuesto_items", {
      fields: ["presupuesto_id", "repuesto_id"],
      type: "unique",
      name: "presupuesto_items_presupuesto_repuesto_unique",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("presupuesto_items");
    await queryInterface.dropTable("presupuestos");
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_presupuestos_estado";');
  },
};
