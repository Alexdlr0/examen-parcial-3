import { useEffect, useState } from "react"
import { Spinner } from "../../../components/atoms/Spinner"
import { Pagination } from "../../../components/molecules/Pagination"
import { Carousel } from "../../../components/organisms/Carousel"
import { getBrands } from "../services/brands.service"
import type { BrandsResponse } from "../types"

const brandsPageSize = 10

export function BrandsSection() {
  const [page, setPage] = useState(1)
  const [response, setResponse] = useState<BrandsResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    let ignoreResult = false

    async function loadBrands() {
      try {
        const data = await getBrands(page, brandsPageSize)

        if (!ignoreResult) {
          setResponse(data)
        }
      } catch (er) {
        console.log ("internal server error" + er)
        if (!ignoreResult) {
          setHasError(true)
        }
      } finally {
        if (!ignoreResult) {
          setIsLoading(false)
        }
      }
    }

    void loadBrands()
    return () => {
      ignoreResult = true
    }
  }, [page])

  function changePage(nextPage: number) {
    setIsLoading(true)
    setHasError(false)
    setPage(nextPage)
  }

  const totalPages = response?.totalPages ?? 0
  const slides = response?.brands.map(({ id, name, description }) => ({
    id,
    title: name,
    description,
  })) ?? []

  return (
    <section aria-labelledby="brands-heading" className="mt-14 border-t border-stone-200 pt-10">
      <h2 id="brands-heading" className="mb-6 text-2xl font-bold tracking-tight sm:text-3xl">
        Marcas
      </h2>

      {isLoading && <Spinner label="Cargando marcas…" />}
      {!isLoading && hasError && (
        <p role="alert" className="text-red-700">No se pudieron cargar las marcas.</p>
      )}
      {!isLoading && !hasError && response && (
        response.brands.length > 0
          ? <Carousel slides={slides} />
          : <p role="status">No hay marcas disponibles</p>
      )}

      {!hasError && totalPages > 1 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          isLoading={isLoading}
          onPageChange={changePage}
          ariaLabel="Paginación de marcas"
        />
      )}
    </section>
  )
}
