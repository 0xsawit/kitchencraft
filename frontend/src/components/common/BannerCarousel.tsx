import { useCallback, useEffect, useState, type KeyboardEvent } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { Icon } from "@iconify/react";

export interface BannerItem {
  src: string;
  alt: string;
}

interface BannerCarouselProps {
  banners: BannerItem[];
  intervalMs?: number;
}

export default function BannerCarousel({
  banners,
  intervalMs = 5000,
}: BannerCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      align: "start",
      loop: true,
      slidesToScroll: "auto",
    },
    [
      Autoplay({
        delay: intervalMs,
        stopOnInteraction: false,
        stopOnMouseEnter: true,
      }),
    ],
  );

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const syncCarouselState = useCallback(() => {
    if (!emblaApi) return;
    setScrollSnaps(emblaApi.scrollSnapList());
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    const frameId = window.requestAnimationFrame(syncCarouselState);
    emblaApi.on("select", syncCarouselState);
    emblaApi.on("reInit", syncCarouselState);
    return () => {
      window.cancelAnimationFrame(frameId);
      emblaApi.off("select", syncCarouselState);
      emblaApi.off("reInit", syncCarouselState);
    };
  }, [emblaApi, syncCarouselState]);

  const scrollPrev = useCallback(() => {
    emblaApi?.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    emblaApi?.scrollNext();
  }, [emblaApi]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollNext();
    }
  };

  return (
    <div
      className="group relative select-none"
      role="region"
      aria-roledescription="carousel"
      aria-label="Banner promosi Kitchen Craft"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div className="overflow-hidden rounded-lg" ref={emblaRef}>
        <div className="-ml-3 flex">
          {banners.map((banner, index) => (
            <div
              key={banner.src}
              className="min-w-0 shrink-0 grow-0 basis-full pl-3 md:basis-1/2"
            >
              <div className="overflow-hidden rounded-lg shadow-md">
                <img
                  className="aspect-video w-full object-cover"
                  src={banner.src}
                  alt={banner.alt}
                  loading={index < 2 ? "eager" : "lazy"}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={scrollPrev}
        aria-label="Banner sebelumnya"
        className="bg-primary/50 text-bg hover:bg-primary/75 absolute top-1/2 left-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full opacity-80 transition-opacity group-hover:opacity-100 focus:opacity-100"
      >
        <Icon icon="mdi:chevron-left" width={24} />
      </button>

      <button
        type="button"
        onClick={scrollNext}
        aria-label="Banner berikutnya"
        className="bg-primary/50 text-bg hover:bg-primary/75 absolute top-1/2 right-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full opacity-80 transition-opacity group-hover:opacity-100 focus:opacity-100"
      >
        <Icon icon="mdi:chevron-right" width={24} />
      </button>

      {scrollSnaps.length > 1 && (
        <div
          className="mt-3 flex justify-center gap-2"
          role="tablist"
          aria-label="Pilih slide banner"
        >
          {scrollSnaps.map((_, index) => {
            const isActive = index === selectedIndex;
            return (
              <button
                key={index}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Slide ${index + 1}`}
                onClick={() => emblaApi?.scrollTo(index)}
                className={`h-2 rounded-full transition-all ${
                  isActive
                    ? "bg-accent-2 w-6"
                    : "bg-primary/25 hover:bg-primary/45 w-2"
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
