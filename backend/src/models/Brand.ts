import { Model, DataTypes } from "sequelize"
import sequelizeConnection from "../conf/sequelize.connection.ts"

const sequelize = sequelizeConnection.getSequelize()

export interface IBrand extends Model {
  id: number
  name: string
  description: string
  createdAt: Date
  updatedAt: Date
}

const Brand = sequelize.define<IBrand>(
  "Brand",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        isValidName(value: unknown) {
          if (typeof value !== "string") {
            throw new Error("debe ser un string")
          }
          const trimmed = value.trim()
          if (trimmed.length < 1 || trimmed.length > 255) {
            throw new Error("El nombre tiene que ser menor de 255 caracteres")
          }
        },
      },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        isValidDescription(value: unknown) {
          if (typeof value !== "string") {
            throw new Error("Debe ser un string")
          }
          if (value.trim().length < 1) {
            throw new Error("Debe tener minimo un caracter")
          }
        },
      },
    },
  },
  { timestamps: true },
)

export default Brand
