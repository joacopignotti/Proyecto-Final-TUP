"use strict";

const { randomBytes, scryptSync } = require("node:crypto");

// Mismo formato que authService: "salt:hash" con scrypt.
const hash = (password) => {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
};

// Mismos usuarios que src/mocks/usuarios.ts. Contraseña de todos: taller123
const usuarios = [
  { id: 1, nombre: "Ana", apellido: "Admin", email: "admin@taller.com", rol: "administrador" },
  { id: 2, nombre: "Lucas", apellido: "Técnico", email: "lucas@taller.com", rol: "tecnico" },
  { id: 3, nombre: "Tomás", apellido: "Técnico", email: "tecnico@taller.com", rol: "tecnico" },
];

module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert(
      "usuarios",
      usuarios.map((u) => ({ ...u, activo: true, password_hash: hash("taller123") }))
    );
    // Como insertamos ids fijos, se adelanta la secuencia para que el próximo alta sea el 4.
    await queryInterface.sequelize.query(
      "SELECT setval(pg_get_serial_sequence('usuarios', 'id'), (SELECT MAX(id) FROM usuarios));"
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("usuarios", { id: usuarios.map((u) => u.id) });
  },
};