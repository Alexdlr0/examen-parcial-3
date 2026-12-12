import { api } from "../../../conf/Api"
import type { BrandsResponse } from "../types"

export async function getBrands(page: number, limit: number): Promise<BrandsResponse> {
  try {
    const { data } = await api.get<BrandsResponse>("/brands", {
      params: { page, limit },
    })

    return data
  } catch (er) {
    console.log ("internal server error" + er)
    throw er
  }
}
