export interface Brand {
  id: number
  name: string
  description: string
}

export interface BrandsResponse {
  brands: Brand[]
  page: number
  limit: number
  total: number
  totalPages: number
}
