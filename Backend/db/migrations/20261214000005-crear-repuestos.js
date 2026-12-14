"use strict";

/** Inventario de repuestos (ver docs/modelo-de-datos.md). */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("repuestos", {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      codigo: { type: Sequelize.STRING(50), allowNull: false, unique: true },
      nombre: { type: Sequelize.STRING(150), allowNull: false },
      // DECIMAL para plata: nunca FLOAT (redondea mal).
      costo: { type: Sequelize.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      stock: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      activo: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn("NOW") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn("NOW") },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("repuestos");
  },
};
