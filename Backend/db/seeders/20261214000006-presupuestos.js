"use strict";

// Mismos datos que src/mocks/presupuestos.ts (los ítems van en su propia tabla).
const presupuestos = [
  {"id": 1, "orden_id": 1, "mano_de_obra": 15000, "total": 63000, "estado": "pendiente", "created_at": "2026-10-03T09:00:00.000Z"},
  {"id": 2, "orden_id": 4, "mano_de_obra": 22000, "total": 87000, "estado": "pendiente", "created_at": "2026-11-18T12:00:00.000Z"},
  {"id": 3, "orden_id": 5, "mano_de_obra": 20000, "total": 105000, "estado": "aprobado", "created_at": "2026-11-16T10:30:00.000Z"},
  {"id": 4, "orden_id": 8, "mano_de_obra": 18000, "total": 73000, "estado": "pendiente", "created_at": "2026-11-14T11:00:00.000Z"},
  {"id": 5, "orden_id": 9, "mano_de_obra": 25000, "total": 43000, "estado": "aprobado", "created_at": "2026-11-09T12:00:00.000Z"},
  {"id": 6, "orden_id": 10, "mano_de_obra": 16000, "total": 38000, "estado": "aprobado", "created_at": "2026-10-26T10:00:00.000Z"},
  {"id": 7, "orden_id": 13, "mano_de_obra": 15000, "total": 40000, "estado": "rechazado", "created_at": "2026-10-29T12:00:00.000Z"},
  {"id": 8, "orden_id": 15, "mano_de_obra": 15000, "total": 35000, "estado": "rechazado", "created_at": "2026-11-06T11:00:00.000Z"},
];

const items = [
  {"id": 1, "presupuesto_id": 1, "repuesto_id": 1, "cantidad": 1, "costo_unitario": 48000},
  {"id": 2, "presupuesto_id": 2, "repuesto_id": 2, "cantidad": 1, "costo_unitario": 65000},
  {"id": 3, "presupuesto_id": 3, "repuesto_id": 3, "cantidad": 1, "costo_unitario": 85000},
  {"id": 4, "presupuesto_id": 4, "repuesto_id": 4, "cantidad": 1, "costo_unitario": 55000},
  {"id": 5, "presupuesto_id": 5, "repuesto_id": 5, "cantidad": 1, "costo_unitario": 18000},
  {"id": 6, "presupuesto_id": 6, "repuesto_id": 6, "cantidad": 1, "costo_unitario": 22000},
  {"id": 7, "presupuesto_id": 7, "repuesto_id": 7, "cantidad": 1, "costo_unitario": 25000},
  {"id": 8, "presupuesto_id": 8, "repuesto_id": 8, "cantidad": 1, "costo_unitario": 20000},
];

const ajustarSecuencia = (queryInterface, tabla) =>
  queryInterface.sequelize.query(
    `SELECT setval(pg_get_serial_sequence('${tabla}', 'id'), (SELECT MAX(id) FROM ${tabla}));`
  );

module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert(
      "presupuestos",
      presupuestos.map((p) => ({ ...p, created_at: new Date(p.created_at), updated_at: new Date(p.created_at) }))
    );
    await queryInterface.bulkInsert("presupuesto_items", items);
    await ajustarSecuencia(queryInterface, "presupuestos");
    await ajustarSecuencia(queryInterface, "presupuesto_items");
  },

  async down(queryInterface) {
    // Los ítems se borran solos (ON DELETE CASCADE).
    await queryInterface.bulkDelete("presupuestos", { id: presupuestos.map((p) => p.id) });
  },
};
