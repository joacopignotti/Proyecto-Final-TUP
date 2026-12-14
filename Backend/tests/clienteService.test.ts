import { describe, expect, it } from "vitest";
import type { Cliente } from "../src/models/Cliente";
import { clienteService } from "../src/services/clienteService";

describe("clienteService", () => {
    it("lista clientes paginados y permite buscar por DNI o nombre", async () => {
    const res = await clienteService.listar({ page: 1, limit: 5, order: "asc" });
    expect(res.data.length).toBeLessThanOrEqual(5);
    expect(res.meta.total).toBeGreaterThanOrEqual(12);

    const filtrado = await clienteService.listar({ page: 1, limit: 10, order: "asc", q: "30111222" });
    expect(filtrado.data.some((c: Cliente) => c.dni === "30111222")).toBe(true);
    });

    it("crea, actualiza y elimina un cliente correctamente", async () => {
    const creado = await clienteService.crear({
        nombre: "Lucía",
        apellido: "Prueba",
        dni: "99888777",
        telefono: "291 4000000",
        email: "lucia.prueba@mail.com",
        activo: true,
        createdAt: new Date().toISOString(),
    });

    expect(creado.id).toBeDefined();
    expect(creado.dni).toBe("99888777");

    const actualizado = await clienteService.actualizar(creado.id, { activo: false });
    expect(actualizado.activo).toBe(false);

    await clienteService.eliminar(creado.id);
    await expect(clienteService.obtener(creado.id)).rejects.toThrow("Cliente no encontrado");
    });   

    it("rechaza crear un cliente con DNI duplicado", async () => {
        await expect(clienteService.crear({
            nombre: "Duplicado",
            apellido: "Test",
            dni: "30111222",
            telefono: "291 4111111",
            email: "dup@mail.com",
            activo: true,
            createdAt: new Date().toISOString(),
        })
        ).rejects.toThrow("Ya existe un cliente registrado con el DNI 30111222");
    });
});