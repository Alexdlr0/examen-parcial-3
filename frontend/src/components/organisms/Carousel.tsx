import { Button } from "../atoms/Button"

export interface CarouselSlide {
  id: number
  imageUrl?: string
  title: string
  description?: string
}

interface CarouselProps {
  slides: CarouselSlide[]
  onSelect?: (id: number) => void
}

export function Carousel({ slides, onSelect }: CarouselProps) {
  if (slides.length === 0) return null

  return (
    <section
      tabIndex={slides.length > 1 ? 0 : undefined}
      className="mb-8 flex snap-x snap-mandatory overflow-x-auto rounded-xl border border-stone-200 bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
    >
      {slides.map(({ id, imageUrl, title, description }) => (
        <div
          key={id}
          className={`grid w-full shrink-0 snap-start snap-always ${imageUrl ? "sm:grid-cols-2" : ""}`}
        >
          {imageUrl && (
            <img src={imageUrl} alt="" loading="lazy" className="h-44 w-full bg-stone-100 object-contain sm:h-56" />
          )}
          <div className="flex min-w-0 flex-col items-start justify-center gap-4 p-5 sm:p-8">
            <h2 className="break-words text-2xl font-semibold">{title}</h2>
            {description && <p className="break-words text-slate-700">{description}</p>}
            {onSelect && <Button onClick={() => onSelect(id)}>Ver</Button>}
          </div>
        </div>
      ))}
    </section>
  )
}
