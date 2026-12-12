import express from "express"
import type { AddressInfo } from "node:net"
import { afterEach, describe, expect, it, vi } from "vitest"
import { BrandController } from "../controllers/brands.controller.ts"
import { Brand } from "../models/index.ts"
import { BrandRoutes } from "../routes/brands.routes.ts"

function createTestApp() {
  const app = express()
  app.use(express.json())
  app.use("/api/v1/brands", BrandRoutes.router)
  return app
}

async function withServer(run: (baseUrl: string) => Promise<void>) {
  const app = createTestApp()
  const server = app.listen(0)

  await new Promise<void>((resolve) => {
    server.once("listening", () => resolve())
  })

  try {
    const { port } = server.address() as AddressInfo
    await run(`http://127.0.0.1:${port}`)
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((er) => {
        if (er) {
          console.log ("internal server error" + er)
          reject(er)
          return
        }
        resolve()
      })
    })
  }
}

describe("Brand API and Model", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("injects the code generator dependency into BrandController", () => {
    const customGenerator = () => "123456"
    const controller = new BrandController(customGenerator)
    expect(controller.getCodeGenerator()()).toBe("123456")
  })

  it("validates Brand model rules directly in Sequelize", async () => {
    await expect(Brand.build({ name: "  Acme  ", description: "Marca valida" }).validate()).resolves.toBeDefined()
    await expect(Brand.build({ name: "   ", description: "Marca" }).validate()).rejects.toThrow()
    await expect(Brand.build({ name: "a".repeat(256), description: "Marca" }).validate()).rejects.toThrow()
    await expect(Brand.build({ name: "Acme", description: "   " }).validate()).rejects.toThrow()
  })

  it("POST /api/v1/brands creates a brand and returns 201 with id, name and description", async () => {
    const createSpy = vi.spyOn(Brand, "create").mockResolvedValue({
      id: 1,
      name: "Acme",
      description: "Productos de calidad",
    } as never)

    await withServer(async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/v1/brands`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "  Acme  ",
          description: "  Productos de calidad  ",
        }),
      })

      const body = await response.json()
      expect(response.status).toBe(201)
      expect(body).toEqual({
        id: 1,
        name: "Acme",
        description: "Productos de calidad",
      })
      expect(createSpy).toHaveBeenCalledWith({
        name: "Acme",
        description: "Productos de calidad",
      })
    })
  })

  it("POST /api/v1/brands returns 400 when required fields are missing, whitespace-only, non-string, or too long", async () => {
    const createSpy = vi.spyOn(Brand, "create")
    const invalidPayloads = [
      {},
      { name: "Acme" },
      { description: "Desc" },
      { name: "   ", description: "Desc" },
      { name: "Acme", description: "   " },
      { name: 123, description: "Desc" },
      { name: "Acme", description: false },
      { name: null, description: "Desc" },
      { name: "a".repeat(256), description: "Desc" },
    ]

    await withServer(async (baseUrl) => {
      for (const payload of invalidPayloads) {
        const response = await fetch(`${baseUrl}/api/v1/brands`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
        expect(response.status).toBe(400)
      }
    })

    expect(createSpy).not.toHaveBeenCalled()
  })

  it("GET /api/v1/brands returns paginated brands ordered by id ASC with totals", async () => {
    const storedBrands = [
      { id: 1, name: "Marca 1", description: "Desc 1" },
      { id: 2, name: "Marca 2", description: "Desc 2" },
      { id: 3, name: "Marca 3", description: "Desc 3" },
      { id: 4, name: "Marca 4", description: "Desc 4" },
      { id: 5, name: "Marca 5", description: "Desc 5" },
    ]

    const findSpy = vi.spyOn(Brand, "findAndCountAll").mockImplementation((async (options?: {
      limit?: number
      offset?: number
    }) => {
      const offset = options?.offset ?? 0
      const limit = options?.limit ?? 10
      return {
        count: storedBrands.length,
        rows: storedBrands.slice(offset, offset + limit),
      }
    }) as never)

    await withServer(async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/v1/brands?page=2&limit=2`)
      const body = await response.json()

      expect(response.status).toBe(200)
      expect(body).toEqual({
        brands: [
          { id: 3, name: "Marca 3", description: "Desc 3" },
          { id: 4, name: "Marca 4", description: "Desc 4" },
        ],
        page: 2,
        limit: 2,
        total: 5,
        totalPages: 3,
      })

      expect(findSpy).toHaveBeenCalledWith({
        attributes: ["id", "name", "description"],
        order: [["id", "ASC"]],
        limit: 2,
        offset: 2,
      })

      const outOfRange = await fetch(`${baseUrl}/api/v1/brands?page=4&limit=2`)
      const outBody = await outOfRange.json()
      expect(outOfRange.status).toBe(200)
      expect(outBody).toEqual({
        brands: [],
        page: 4,
        limit: 2,
        total: 5,
        totalPages: 3,
      })
    })
  })

  it("GET /api/v1/brands returns empty list and 0 totals when table is empty", async () => {
    vi.spyOn(Brand, "findAndCountAll").mockResolvedValue({
      count: 0,
      rows: [],
    } as never)

    await withServer(async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/v1/brands`)
      const body = await response.json()

      expect(response.status).toBe(200)
      expect(body).toEqual({
        brands: [],
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
      })
    })
  })

  it("GET /api/v1/brands returns 400 for invalid page or limit", async () => {
    const findSpy = vi.spyOn(Brand, "findAndCountAll")
    const invalidQueries = ["page=0", "limit=0", "limit=1.5", "page=-1", "page=abc", "limit="]

    await withServer(async (baseUrl) => {
      for (const query of invalidQueries) {
        const response = await fetch(`${baseUrl}/api/v1/brands?${query}`)
        expect(response.status).toBe(400)
      }
    })

    expect(findSpy).not.toHaveBeenCalled()
  })
})
