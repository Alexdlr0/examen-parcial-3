import { body, query } from "express-validator"

const isPositiveIntegerQuery = (value: unknown) => {
  if (typeof value !== "string") {
    return false
  }
  if (!/^\d+$/.test(value)) {
    return false
  }
  const parsed = Number(value)
  return Number.isSafeInteger(parsed) && parsed >= 1
}

export const createBrandValidator = [
  body("name")
    .exists({ values: "undefined" }).withMessage("name is required").bail()
    .isString().withMessage("name must be a string").bail()
    .trim()
    .isLength({ min: 1, max: 255 }).withMessage("name must be between 1 and 255 characters"),
  body("description")
    .exists({ values: "undefined" }).withMessage("description is required").bail()
    .isString().withMessage("description must be a string").bail()
    .trim()
    .isLength({ min: 1 }).withMessage("description must contain at least 1 character"),
]

export const brandPaginationValidator = [
  query("page")
    .optional()
    .custom(isPositiveIntegerQuery).withMessage("page must be a positive integer"),
  query("limit")
    .optional()
    .custom(isPositiveIntegerQuery).withMessage("limit must be a positive integer"),
]
