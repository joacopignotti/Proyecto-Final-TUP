"use strict";

// Mismos datos que src/mocks/repuestos.ts
const repuestos = [
  {"id": 1, "codigo": "PAN-G32", "nombre": "Pantalla Moto G32", "costo": 48000, "stock": 5, "activo": true},
  {"id": 2, "codigo": "BAT-IP11", "nombre": "Batería iPhone 11", "costo": 65000, "stock": 3, "activo": true},
  {"id": 3, "codigo": "PAN-TABA8", "nombre": "Módulo táctil Samsung Tab A8", "costo": 85000, "stock": 2, "activo": true},
  {"id": 4, "codigo": "CAM-S21", "nombre": "Cámara trasera Samsung S21", "costo": 55000, "stock": 4, "activo": true},
  {"id": 5, "codigo": "FAN-PS4", "nombre": "Ventilador PlayStation 4", "costo": 18000, "stock": 8, "activo": true},
  {"id": 6, "codigo": "USB-EDGE30", "nombre": "Conector de carga Motorola Edge 30", "costo": 22000, "stock": 6, "activo": true},
  {"id": 7, "codigo": "USB-A54", "nombre": "Módulo de carga Samsung A54", "costo": 25000, "stock": 1, "activo": true},
  {"id": 8, "codigo": "PAR-REDMI12", "nombre": "Parlante Xiaomi Redmi Note 12", "costo": 20000, "stock": 0, "activo": true},
  {"id": 9, "codigo": "TEC-HP15", "nombre": "Teclado HP 15", "costo": 32000, "stock": 2, "activo": true},
  {"id": 10, "codigo": "LCD-DELL15", "nombre": "Pantalla LCD Dell Inspiron 15", "costo": 110000, "stock": 3, "activo": true},
  {"id": 11, "codigo": "SIM-POCOX5", "nombre": "Lector SIM Poco X5", "costo": 19000, "stock": 5, "activo": true},
  {"id": 12, "codigo": "BAT-G32", "nombre": "Batería Motorola G32", "costo": 28000, "stock": 7, "activo": true},
  {"id": 13, "codigo": "FAN-NOTE", "nombre": "Cooler para notebook universal", "costo": 24000, "stock": 1, "activo": true},
  {"id": 14, "codigo": "FLEX-IP11", "nombre": "Flex de encendido iPhone 11", "costo": 16000, "stock": 0, "activo": true},
  {"id": 15, "codigo": "CARG-USB", "nombre": "Centro de carga USB-C universal", "costo": 12000, "stock": 10, "activo": true},
];

module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert("repuestos", repuestos);
    await queryInterface.sequelize.query(
      "SELECT setval(pg_get_serial_sequence('repuestos', 'id'), (SELECT MAX(id) FROM repuestos));"
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("repuestos", { id: repuestos.map((r) => r.id) });
  },
};
