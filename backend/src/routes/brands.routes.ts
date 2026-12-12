import { Router } from "express"
import { BrandController } from "../controllers/brands.controller.ts"
import { validate } from "../middlewares/validateData.ts"
import { generateSixDigitCode } from "../utils/generateCode.util.ts"
import { brandPaginationValidator, createBrandValidator } from "../validators/brand.ts"

export class BrandRoutes {
  static get router(): Router {
    const router = Router()
    const brandController = new BrandController(generateSixDigitCode)

    router.post("/", createBrandValidator, validate, brandController.createBrand)
    router.get("/", brandPaginationValidator, validate, brandController.getBrands)

    return router
  }
}
