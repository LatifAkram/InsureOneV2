import type { CarouselItem } from '@/types/index.ts'
import autoVideo from '@/assets/videos/auto.webm'
import homeVideo from '@/assets/videos/home.webm'
import healthVideo from '@/assets/videos/health.webm'
import workersCompVideo from '@/assets/videos/workers-comp.webm'

export const carouselItems: CarouselItem[] = [
  {
    id: 0,
    title: 'Auto Insurance',
    description: 'Starting from',
    price: '$2,094',
    strikePrice: '$2,500',
    savings: 'You save $406',
    videoSrc: autoVideo,
  },
  {
    id: 1,
    title: 'Home Insurance',
    description: 'Starting from',
    price: '$15,000',
    strikePrice: '$15,500',
    savings: 'You save $500',
    videoSrc: homeVideo,
  },
  {
    id: 2,
    title: 'Health Insurance',
    description: 'Coverage from',
    price: '$30,000',
    savings: 'Pure Protection',
    videoSrc: healthVideo,
  },
  {
    id: 3,
    title: 'Workers Comp',
    description: 'Starting from',
    price: '$499',
    strikePrice: '$600',
    savings: 'You save $101',
    videoSrc: workersCompVideo,
  },
]
