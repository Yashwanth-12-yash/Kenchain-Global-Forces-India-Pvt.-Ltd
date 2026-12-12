import constructionImg from '../assets/construction.jpg';
import energyImg from '../assets/energy.jpg';
import manufacturingImg from '../assets/manufacturing.jpg';
import agricultureImg from '../assets/agriculture.jpg';
import importExportImg from '../assets/import-export.jpg';

export const HERO_SLIDES = [
  {
    id: 'slide-1',
    counter: '01',
    eyebrow: 'KENCHAIN GLOBAL FORCES INDIA · CONSTRUCTION & INFRASTRUCTURE',
    headline: 'Building the foundations',
    description:
      'Connecting engineering capability with the infrastructure needs of a growing economy.',
    image: constructionImg,
    imageAlt: 'Industrial construction and civil engineering infrastructure site in India',
    primaryCta: { label: 'Explore our divisions', page: 'divisions' },
    secondaryCta: { label: 'Discover Kenchain', page: 'about' },
  },
  {
    id: 'slide-2',
    counter: '02',
    eyebrow: 'KENCHAIN GLOBAL FORCES INDIA · RENEWABLE ENERGY',
    headline: 'Powering a cleaner future',
    description:
      'Exploring solar and sustainable energy opportunities for a future-ready India.',
    image: energyImg,
    imageAlt: 'Utility-scale solar photovoltaic array and wind turbines at golden hour',
    primaryCta: { label: 'Explore our divisions', page: 'divisions' },
    secondaryCta: { label: 'Discover Kenchain', page: 'about' },
  },
  {
    id: 'slide-3',
    counter: '03',
    eyebrow: 'KENCHAIN GLOBAL FORCES INDIA · MANUFACTURING',
    headline: 'Advancing modern industry',
    description:
      'Supporting industrial capability, equipment and Make in India ambitions.',
    image: manufacturingImg,
    imageAlt: 'Modern automated manufacturing and precision engineering facility',
    primaryCta: { label: 'Explore our divisions', page: 'divisions' },
    secondaryCta: { label: 'Discover Kenchain', page: 'about' },
  },
  {
    id: 'slide-4',
    counter: '04',
    eyebrow: 'KENCHAIN GLOBAL FORCES INDIA · AGRICULTURE & FARMING',
    headline: 'Growing with the land',
    description:
      'Backing agricultural production and allied opportunities across the value chain.',
    image: agricultureImg,
    imageAlt: 'Modern terraced agriculture and greenhouse farming landscape in southern India',
    primaryCta: { label: 'Explore our divisions', page: 'divisions' },
    secondaryCta: { label: 'Discover Kenchain', page: 'about' },
  },
  {
    id: 'slide-5',
    counter: '05',
    eyebrow: 'KENCHAIN GLOBAL FORCES INDIA · IMPORT & EXPORT',
    headline: 'Connecting markets',
    description:
      'Building pathways between Indian products, global trade and new markets.',
    image: importExportImg,
    imageAlt: 'International maritime container port terminal illuminated at dusk',
    primaryCta: { label: 'Explore our divisions', page: 'divisions' },
    secondaryCta: { label: 'Discover Kenchain', page: 'about' },
  },
];
