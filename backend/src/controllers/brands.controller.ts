import type { Request, Response } from "express"
import { Brand } from "../models/index.ts"
import { generateSixDigitCode } from "../utils/generateCode.util.ts"

export type CodeGenerator = () => string

export class BrandController {
  private readonly generateCode: CodeGenerator

  constructor(generateCode: CodeGenerator = generateSixDigitCode) {
    this.generateCode = generateCode
  }

  public getCodeGenerator(): CodeGenerator {
    return this.generateCode
  }

  public createBrand = async (req: Request, res: Response) => {
    try {
      const name = String(req.body.name).trim()
      const description = String(req.body.description).trim()

      const brand = await Brand.create({ name, description })

      res.status(201).json({
        id: brand.id,
        name: brand.name,
        description: brand.description,
      })
    } catch (er) {
      console.log ("internal server error" + er)
      res.status(500).json({ message: "internal server error" })
    }
  }

  public getBrands = async (req: Request, res: Response) => {
    try {
      const page = req.query.page !== undefined ? Number(req.query.page) : 1
      const limit = req.query.limit !== undefined ? Number(req.query.limit) : 10
      const offset = (page - 1) * limit

      const { count, rows } = await Brand.findAndCountAll({
        attributes: ["id", "name", "description"],
        order: [["id", "ASC"]],
        limit,
        offset,
      })

      const total = count
      const totalPages = total === 0 ? 0 : Math.ceil(total / limit)

      res.status(200).json({
        brands: rows,
        page,
        limit,
        total,
        totalPages,
      })
    } catch (er) {
      console.log ("internal server error" + er)
      res.status(500).json({ message: "internal server error" })
    }
  }
}
