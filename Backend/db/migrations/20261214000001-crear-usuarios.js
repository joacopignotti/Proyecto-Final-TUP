"use strict";

/** Crea la tabla usuarios (ver docs/modelo-de-datos.md). */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("usuarios", {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      nombre: { type: Sequelize.STRING(100), allowNull: false },
      apellido: { type: Sequelize.STRING(100), allowNull: false },
      email: { type: Sequelize.STRING(150), allowNull: false, unique: true },
      rol: { type: Sequelize.ENUM("administrador", "tecnico"), allowNull: false, defaultValue: "tecnico" },
      activo: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      password_hash: { type: Sequelize.STRING(255), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn("NOW") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn("NOW") },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("usuarios");
    // Postgres crea un tipo para el ENUM: hay que borrarlo aparte.
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_usuarios_rol";');
  },
};