import constructionImg from '../assets/construction.jpg';
import energyImg from '../assets/energy.jpg';
import manufacturingImg from '../assets/manufacturing.jpg';
import agricultureImg from '../assets/agriculture.jpg';
import importExportImg from '../assets/import-export.jpg';
import evChargingImg from '../assets/ev-charging.jpg';
import electronicsImg from '../assets/electronics.jpg';
import corporateFinanceImg from '../assets/corporate-finance.jpg';
import manpowerImg from '../assets/manpower.jpg';
import hospitalityImg from '../assets/hospitality.jpg';

export const DIVISION_CATEGORIES = [
  'All',
  'Infrastructure & Civil',
  'Clean Energy',
  'Manufacturing',
  'Manufacturing & EV',
  'Trade & Services',
];

export const DIVISIONS = [
  {
    id: 'construction-mining-woodwork',
    number: '01',
    name: 'Construction, Mining & Woodwork',
    category: 'Infrastructure & Civil',
    accent: '#c9822b',
    contactEmail: 'builders@kgfipl.com',
    image: constructionImg,
    summary:
      'Infrastructure, civil works, mining operations and woodwork for industrial and commercial projects.',
    capabilities: [
      'Commercial and industrial construction',
      'Civil infrastructure and development works',
      'Mining operations and material handling',
      'Roads, warehouses and industrial facilities',
      'Interior and exterior woodwork',
      'Structural fabrication and project execution',
    ],
  },
  {
    id: 'renewable-energy',
    number: '02',
    name: 'Renewable Energy',
    category: 'Clean Energy',
    accent: '#2e9a62',
    contactEmail: 'energy@kgfipl.com',
    image: energyImg,
    summary: 'Sustainable, future-ready energy through renewable power generation.',
    capabilities: [
      'Solar power systems and projects',
      'Wind energy and turbine solutions',
      'Thermoelectric and hydroelectric power',
      'Waste-to-energy and eco-friendly systems',
      'Equipment, installation and maintenance',
      'Green energy for industries and communities',
    ],
  },
  {
    id: 'manufacturing',
    number: '03',
    name: 'Manufacturing',
    category: 'Manufacturing',
    accent: '#4a67c2',
    contactEmail: 'kenchain@kgfipl.com',
    image: manufacturingImg,
    summary: 'A wide range of manufacturing supporting Indian industry and Make in India.',
    capabilities: [
      'Food processing units and equipment',
      'Flour mills and grain processing',
      'Electronics and electrical equipment',
      'Mechanical and industrial machinery',
      'Distillery and specialised units',
    ],
  },
  {
    id: 'agriculture-farming',
    number: '04',
    name: 'Agriculture & Farming',
    category: 'Trade & Services',
    accent: '#7ba02d',
    contactEmail: 'kenchain@kgfipl.com',
    image: agricultureImg,
    summary: 'Modern agriculture focused on productivity, sustainability and rural development.',
    capabilities: [
      'Crop cultivation and production',
      'Dairy, poultry, fisheries and allied farming',
      'Horticulture, plantation and organic farming',
      'Processing, storage and distribution',
      'Modern farming equipment and agri-business',
      'Agricultural consultancy',
    ],
  },
  {
    id: 'ev-vehicle-equipment',
    number: '05',
    name: 'EV Vehicle & Equipment',
    category: 'Manufacturing & EV',
    accent: '#1f9aa8',
    contactEmail: 'kenchain@kgfipl.com',
    image: evChargingImg,
    summary: 'Electric vehicles, components, charging systems, batteries, controllers and motors.',
    capabilities: [
      'Electric vehicles',
      'Batteries and charging systems',
      'Motors and controllers',
      'Related equipment and components',
    ],
  },
  {
    id: 'electrical-electronics',
    number: '06',
    name: 'Electrical & Electronics',
    category: 'Manufacturing & EV',
    accent: '#8e55b5',
    contactEmail: 'kenchain@kgfipl.com',
    image: electronicsImg,
    summary:
      'Electrical and electronic equipment for industrial, commercial and technology applications.',
    capabilities: [
      'Electrical equipment, wiring and control panels',
      'Electronic devices and industrial systems',
      'EV equipment, batteries and charging',
      'Consumer electronics and technology products',
      'Manufacturing, assembly and distribution',
      'Installation, maintenance and support',
    ],
  },
  {
    id: 'import-export',
    number: '07',
    name: 'Import & Export',
    category: 'Trade & Services',
    accent: '#2a6fb0',
    contactEmail: 'kenchain@kgfipl.com',
    image: importExportImg,
    summary:
      'Strengthening India’s position in global markets by promoting Indian-made products.',
    capabilities: [
      'Export of Indian products and services',
      'Import of machinery, raw materials and equipment',
      'International trade partnerships and sourcing',
      'Shipping, logistics and customs coordination',
      'Agricultural, industrial and consumer goods trade',
      'Documentation and compliance support',
    ],
  },
  {
    id: 'finance-education',
    number: '08',
    name: 'Finance & Education',
    category: 'Trade & Services',
    accent: '#b5762a',
    contactEmail: 'kenchain@kgfipl.com',
    image: corporateFinanceImg,
    summary: 'Financial services, educational ventures and skill-development initiatives.',
    capabilities: [
      'Financial institution and business support',
      'Investment and lending opportunities',
      'Educational institutions and training centres',
      'Skill development and vocational programs',
      'Consulting and institutional development',
      'Career-oriented education initiatives',
    ],
  },
  {
    id: 'security-manpower-supply',
    number: '09',
    name: 'Security & Manpower Supply',
    category: 'Trade & Services',
    accent: '#c04f55',
    contactEmail: 'hr@kgfipl.com',
    image: manpowerImg,
    summary: 'Skilled and unskilled manpower for government and private sectors.',
    capabilities: [
      'Skilled manpower for industries and factories',
      'Government and private sector staffing',
      'Construction and infrastructure workforce',
      'Technical staff, operators and supervisors',
      'Security, housekeeping and support staff',
      'Contract and project-based manpower',
    ],
  },
  {
    id: 'hospitality-adventures',
    number: '10',
    name: 'Hospitality & Adventures',
    category: 'Trade & Services',
    accent: '#d0643a',
    contactEmail: 'kenchain@kgfipl.com',
    image: hospitalityImg,
    summary:
      'Hotels, resorts, tourism and adventure experiences that bring together comfort and exploration.',
    capabilities: [
      'Hotels, resorts and guest accommodation',
      'Restaurants, cafés and catering',
      'Tourism and travel experiences',
      'Adventure and outdoor activities',
      'Hospitality management and support',
      'Corporate retreats, events and group experiences',
    ],
  },
];

export const FEATURED_PORTFOLIO = [
  {
    kicker: '01 / INDUSTRY',
    title: 'Make in India manufacturing',
    description: 'Industrial capability, equipment and production solutions.',
    image: manufacturingImg,
    divisionId: 'manufacturing',
  },
  {
    kicker: '02 / ENERGY',
    title: 'Powering a cleaner future',
    description: 'Solar, wind and sustainable energy initiatives across sectors.',
    image: energyImg,
    divisionId: 'renewable-energy',
  },
  {
    kicker: '03 / GLOBAL TRADE',
    title: 'Connecting markets',
    description: 'Expanding Indian products, sourcing and international trade links.',
    image: importExportImg,
    divisionId: 'import-export',
  },
];
