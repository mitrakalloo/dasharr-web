import { MediaPosterCard } from '@/components/media/MediaPosterCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import type { DiscoverCard } from '@/lib/services/seerr.discover'

interface DiscoverShelfRowProps {
  title: string
  items: DiscoverCard[]
  onSelect: (item: DiscoverCard) => void
}

export function DiscoverShelfRow({ title, items, onSelect }: DiscoverShelfRowProps) {
  return (
    <section className="space-y-3">
      <SectionHeader title={title} count={items.length} />
      <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto overscroll-x-contain px-4 pb-1 sm:mx-0 sm:scroll-px-0 sm:px-0">
        {items.map((item) => (
          <MediaPosterCard
            key={item.id}
            layout="poster"
            title={item.title}
            year={item.year}
            mediaType={item.type}
            poster={item.poster}
            rating={item.rating}
            source="seerr"
            availability="requestable"
            onOpen={() => onSelect(item)}
          />
        ))}
      </div>
    </section>
  )
}
