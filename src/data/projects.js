import energyImg from '../assets/energy.jpg';
import evChargingImg from '../assets/ev-charging.jpg';
import agricultureImg from '../assets/agriculture.jpg';
import hospitalityImg from '../assets/hospitality.jpg';

export const PROJECTS = [
  {
    id: 'mega-solar-park',
    number: '01',
    status: 'Pre-development concept',
    category: 'Clean Energy',
    name: 'Mega Solar Park & Energy Storage',
    location: 'South India Corridor',
    image: energyImg,
    summary:
      'A planned grid-scale solar and battery storage facility to supply clean power to industrial zones in South India.',
    scopeNotes: [
      'Grid-scale solar photovoltaic generation concept',
      'Utility-grade battery energy storage integration',
      'Intended to support industrial power corridors in South India',
    ],
    disclaimerTag: 'Planning & feasibility stage',
  },
  {
    id: 'ev-commercial-fleet',
    number: '02',
    status: 'Concept initiative',
    category: 'Electric Mobility',
    name: 'EV Commercial Fleet & Charging Hubs',
    location: 'Karnataka Industrial Belt',
    image: evChargingImg,
    summary:
      'Electric utility vehicles with charging infrastructure for urban and intercity logistics.',
    scopeNotes: [
      'Commercial electric utility fleet deployment concept',
      'Fast-charging station network across key industrial corridors',
      'Integrated fleet battery and controller support ecosystem',
    ],
    disclaimerTag: 'Concept exploration stage',
  },
  {
    id: 'eco-industrial-food-park',
    number: '03',
    status: 'Feasibility concept',
    category: 'Agri & Manufacturing',
    name: 'Eco-Industrial & Food Processing Park',
    location: 'South India',
    image: agricultureImg,
    summary:
      'An integrated storage and processing complex with grain silos, flour milling and cold-chain logistics.',
    scopeNotes: [
      'Automated grain silos and flour milling lines',
      'Cold-chain warehousing and agri-processing infrastructure',
      'Direct integration with rural procurement and distribution',
    ],
    disclaimerTag: 'Feasibility evaluation stage',
  },
  {
    id: 'eco-adventure-retreat',
    number: '04',
    status: 'Master planning concept',
    category: 'Hospitality & Tourism',
    name: 'Eco-Adventure Hospitality Retreat',
    location: 'Western Ghats Region',
    image: hospitalityImg,
    summary:
      'A destination hospitality concept combining accommodation, outdoor experiences and curated retreats.',
    scopeNotes: [
      'Sustainable timber and stone guest accommodation pavilions',
      'Curated nature, trekking and outdoor adventure programming',
      'Corporate retreat and group hospitality facilities',
    ],
    disclaimerTag: 'Master planning stage',
  },
];

export const PROJECTS_DISCLAIMER =
  'Project descriptions are presented as planning concepts from the official Kenchain Global Forces roadmap, not as confirmation of active construction, approved funding or committed delivery dates.';
