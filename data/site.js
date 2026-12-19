// All copy comes from plataran.com (see docs/source-audit/03-content-inventory.md).
// Shortened where long; no fact is invented. Owner questions live in docs/content-review.md.

export const OFFICE = {
  name: 'Plataran Head Office',
  address: 'Jl. Brawijaya Raya No.4, Kebayoran Baru, 12160 Jakarta Selatan',
  phone: '+62 (0) 2172 21740',
  phoneHref: 'tel:+62217221740',
  email: 'info.desk@plataran.com',
  whatsapp: '6281110539486',
};

export const NAV = [
  { href: '#philosophy', label: 'Philosophy' },
  { href: '#explore', label: 'Explore' },
  { href: '#stay', label: 'Stay' },
  { href: '#encounters', label: 'Encounters' },
  { href: '#dine', label: 'Dine & celebrate' },
];

export const SOCIAL = [
  { label: 'Instagram', href: 'https://www.instagram.com/plataranindonesia/', icon: 'instagram' },
  { label: 'Facebook', href: 'https://www.facebook.com/PlataranResorts', icon: 'facebook' },
  { label: 'YouTube', href: 'https://www.youtube.com/channel/UCFmoobB8IJyNrqdDuNKZbuw', icon: 'youtube' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/plataranindonesia/', icon: 'linkedin' },
];

// focal: where the subject sits (0..1 of the frame), used to start the island voyage near it
export const HERO_SLIDES = [
  { key: 'hero-komodo', alt: 'A phinisi anchored below a hill in Komodo National Park', focal: [0.62, 0.62] },
  { key: 'hero-borobudur', alt: 'Stupas of Borobudur Temple at dawn', focal: [0.5, 0.55] },
  { key: 'hero-bromo', alt: 'Mount Bromo smoking at first light', focal: [0.3, 0.6] },
  { key: 'hero-menjangan', alt: 'Ocean Front Mangrove Villas at Plataran Menjangan at blue hour', focal: [0.5, 0.5] },
  { key: 'hero-reef', alt: 'A kayak over the reef beside the jetty at Plataran Komodo', focal: [0.7, 0.45] },
];

export const PILLARS = [
  {
    id: 'nature',
    name: 'Nature',
    programme: 'Plataran for the Earth',
    note: 'Conservation of Indonesia’s land and sea, championed through eco-tourism.',
    img: 'ph-nature',
    alt: 'Aerial view of mangrove forest and a boardwalk in West Bali National Park',
  },
  {
    id: 'culture',
    name: 'Culture',
    programme: 'Plataran for the Heritage',
    note: 'Celebrating heritage, from the Caci dance of Flores to Javanese Joglo houses.',
    img: 'ph-culture',
    alt: 'Caci dancers performing on the beach at Plataran Komodo',
  },
  {
    id: 'community',
    name: 'Community',
    programme: 'Plataran for the People',
    note: 'Giving back to the communities around every Plataran destination.',
    img: 'ph-community',
    alt: 'Guests planting with local farmers during Farmer for a Day',
  },
];

export const FACTS = [
  { label: 'Meaning', value: 'God’s most favourite courtyard' },
  { label: 'Three factors', value: 'Exoticism, experience, excellence' },
  { label: 'Eco tourism', value: '382 ha in West Bali National Park' },
];

// Harbour positions are longitude/latitude, projected onto the island map in components/Explore.js
export const DESTINATIONS = [
  {
    id: 'jakarta',
    name: 'Jakarta',
    lon: 106.83, lat: -6.2,
    island: 'java',
    img: 'ex-jakarta',
    alt: 'The glass-roofed conservatory at Plataran Dharmawangsa, Jakarta',
    text: 'Royal Javanese dining in a 150-year-old heritage Joglo house, garden venues and Teras eateries across the capital.',
    places: [
      { name: 'Plataran Dharmawangsa', img: 'dine-dharmawangsa' },
      { name: 'Patio Jakarta', img: 'dine-patio' },
      { name: 'Hutan Kota by Plataran', img: 'dine-hutan-kota' },
      { name: 'Plataran Menteng' },
      { name: 'Plataran Kinandari' },
    ],
  },
  {
    id: 'westjava',
    name: 'West Java',
    lon: 106.98, lat: -6.72,
    island: 'java',
    img: 'ex-westjava',
    alt: 'Bird’s-eye view of Plataran Puncak in the hills of West Java',
    text: 'The nostalgic mountain getaway of Puncak, with suites, villas and the glass houses of Puncak and Bandung.',
    places: [
      { name: 'Plataran Puncak Suites' },
      { name: 'Plataran Puncak Villas' },
      { name: 'Kinandari Glass House' },
      { name: 'Plataran Bandung' },
    ],
  },
  {
    id: 'borobudur',
    name: 'Borobudur',
    lon: 110.2, lat: -7.6,
    island: 'java',
    img: 'ex-borobudur',
    alt: 'Borobudur Temple in the mist at sunrise',
    text: 'Perched on the hills overlooking the iconic Borobudur Temple, with sunrise over six mountains of Java.',
    places: [
      { name: 'Plataran Borobudur', img: 'st-borobudur' },
      { name: 'Plataran Heritage Borobudur' },
      { name: 'Beranda Eyang', img: 'dine-beranda-eyang' },
      { name: 'Prego Borobudur', img: 'dine-prego' },
    ],
  },
  {
    id: 'bromo',
    name: 'Bromo',
    lon: 112.95, lat: -7.94,
    island: 'java',
    park: true,
    img: 'ex-bromo',
    alt: 'Mount Bromo above a sea of clouds',
    text: 'At the gateway of Bromo Tengger Semeru National Park, 16 km from Mt. Bromo, with suites in rare solid Ulin wood.',
    places: [
      { name: 'Plataran Bromo', img: 'st-bromo' },
      { name: 'Teras Bromo' },
      { name: 'Wedding Above the Clouds' },
    ],
  },
  {
    id: 'bali',
    name: 'Bali',
    lon: 114.55, lat: -8.13,
    island: 'bali',
    park: true,
    img: 'ex-bali',
    alt: 'A villa at Plataran Ubud lit at dusk above the paddy fields',
    text: 'From Ubud’s paddy fields and a 100-year-old water temple to West Bali National Park, home of the Bali Starling.',
    places: [
      { name: 'Plataran Ubud', img: 'st-ubud' },
      { name: 'Villa Canggu by Plataran' },
      { name: 'Plataran Menjangan', img: 'st-menjangan' },
      { name: 'Menjangan Ecolodge', img: 'st-ecolodge' },
      { name: 'Plataran L’Harmonie', img: 'st-lharmonie' },
    ],
  },
  {
    id: 'komodo',
    name: 'Komodo',
    lon: 119.88, lat: -8.49,
    island: 'flores',
    park: true,
    img: 'ex-komodo',
    alt: 'Aerial view of the Plataran Komodo jetty and phinisi on turquoise water',
    text: 'A 10-minute boat ride from Labuan Bajo, the gateway to the UNESCO-protected Komodo National Park.',
    places: [
      { name: 'Plataran Komodo', img: 'st-komodo' },
      { name: 'Private Cruises Komodo', img: 'st-cruise-komodo' },
      { name: 'Atlantis On The Rock', img: 'dine-atlantis-rock' },
      { name: 'Atlantis Beach Club', img: 'dine-atlantis-beach' },
    ],
  },
];

export const COLLECTIONS = [
  { id: 'all', name: 'All', line: 'Three collections, each with its own style and character, mirroring the diversity of Indonesia.' },
  { id: 'origins', name: 'Origins', line: 'Premium luxury: absolute privacy in seclusion, with personal butler service.' },
  { id: 'timeless', name: 'Timeless', line: 'Effortless elegance with a tropical touch and traditional Indonesian warmth.' },
  { id: 'crafted', name: 'Crafted', line: 'Lively, uncomplicated dining rooted in local culture: Teras, Patio and Enclave.' },
];

export const STAY_TABS = [
  { id: 'hotels', name: 'Hotels & resorts' },
  { id: 'cruises', name: 'Private cruises' },
  { id: 'eco', name: 'Eco tourism' },
];

// size: tall | wide | pair (two pair cards stack in one column)
export const STAYS = [
  {
    id: 'komodo', tab: 'hotels', collection: 'origins', size: 'tall',
    name: 'Plataran Komodo', tagline: 'Private island retreat', img: 'st-komodo',
    alt: 'The Hanging Pool Residences on the hillside at Plataran Komodo',
    facts: ['Michelin Guide Key Hotel 2025 & 2026', 'Hanging Pool Residence, Founder’s Home, beachfront residences', 'Package: The Sea in Stillness, 2 nights'],
  },
  {
    id: 'menjangan', tab: 'hotels', collection: 'origins', size: 'wide',
    name: 'Plataran Menjangan', tagline: 'Natures splendor unleashed', img: 'st-menjangan',
    alt: 'Plataran Menjangan among mangroves on the coast of West Bali National Park',
    facts: ['Inside West Bali National Park: 175 flora, 167 fauna', 'Ocean Front Mangrove Villa with a personal butler', 'Package: Stillness by Nature, 2 nights'],
  },
  {
    id: 'ubud', tab: 'hotels', collection: 'timeless', size: 'pair',
    name: 'Plataran Ubud', tagline: 'Holistic natural escape', img: 'st-ubud',
    alt: 'Plataran Ubud beside its paddy fields',
    facts: ['51 rooms over paddy fields and a 100-year-old water temple', 'Two infinity pools and a spa', 'Package: Whisper of Ubud, 2 nights'],
  },
  {
    id: 'borobudur', tab: 'hotels', collection: 'timeless', size: 'pair',
    name: 'Plataran Borobudur', tagline: 'Enchanting majestic heritage', img: 'st-borobudur',
    alt: 'The Grand Duplex villa and its pool at Plataran Borobudur',
    facts: ['On the hills overlooking Borobudur Temple', 'Grand Duplex and Javanese Joglo pool villas', 'Package: A Return to Inner Harmony, 2 nights'],
  },
  {
    id: 'bromo', tab: 'hotels', collection: 'timeless', size: 'tall',
    name: 'Plataran Bromo', tagline: 'Above the clouds', img: 'st-bromo',
    alt: 'Plataran Bromo on a ridge above the clouds',
    facts: ['16 km from Mt. Bromo, at the national park gateway', 'Suites in rare solid Ulin wood', 'Package: Return to Serenity, 2 nights'],
  },
  {
    id: 'ecolodge', tab: 'hotels', collection: 'origins', size: 'wide',
    name: 'Menjangan Ecolodge', tagline: 'Rustic wilderness stay', img: 'st-ecolodge',
    alt: 'Sunset over the bay at Menjangan Ecolodge',
    facts: ['In the forest of West Bali National Park', 'Jungle treks, mangrove kayaking and diving', 'Sunset cruises from the Plataran jetty'],
  },
  {
    id: 'cruise-komodo', tab: 'cruises', size: 'wide',
    name: 'Private Cruises Komodo', tagline: 'Luxury on the high seas', img: 'st-cruise-komodo',
    alt: 'A Plataran phinisi with dinner set on deck at sunset',
    facts: ['A fleet of phinisi ships and yachts with crew', 'Day and liveaboard trips around the Komodo Islands', 'Snorkelling, island-hopping and sunset cruises'],
  },
  {
    id: 'cruise-menjangan', tab: 'cruises', size: 'wide',
    name: 'Private Cruises Menjangan', tagline: 'Luxury on the high seas', img: 'st-cruise-menjangan',
    alt: 'A phinisi from above on the deep blue sea off Menjangan',
    facts: ['Departs from the Plataran Private Cruise Jetty', 'A colourful coral garden right by the jetty', 'Day trips to Menjangan Island'],
  },
  {
    id: 'lharmonie', tab: 'eco', size: 'wide',
    name: 'Plataran L’Harmonie – West Bali', tagline: 'God’s secret courtyard', img: 'st-lharmonie',
    alt: 'Deer grazing on the lawn in front of a Joglo at Plataran L’Harmonie',
    facts: ['382 hectares in West Bali National Park, Buleleng', 'Guided wildlife tours, snorkelling, nature walks', 'Home of The Octagon Ocean Club'],
  },
];

// Panel that completes a short tab row, so it never leaves an empty hole
export const STAY_NOTES = {
  cruises: { title: 'Phinisi and yachts', text: 'Luxurious cabins, onboard dining and a professional crew, for day trips or liveaboard voyages.' },
  eco: { title: 'Nature and sustainability in harmony', text: 'An eco-friendly escape inside West Bali National Park, where every experience follows the park’s nature.' },
};

export const MORE_STAYS = [
  { name: 'Villa Canggu by Plataran', tagline: 'Authentic Balinese spirit', place: 'Bali' },
  { name: 'Plataran Heritage Borobudur', tagline: 'Timeless contemporary elegance', place: 'Borobudur' },
  { name: 'Plataran Puncak Suites', tagline: 'Nostalgic mountain getaway', place: 'West Java' },
  { name: 'Plataran Puncak Villas', tagline: 'Nostalgic mountain getaway', place: 'West Java' },
];

// water: the part of the photo that is water, as fractions of the image (x0, y0, x1, y1); used by the ripple
export const ENCOUNTERS = {
  adventure: [
    { name: 'Island Snorkeling Experience', place: 'Komodo', img: 'enc-snorkel', water: [0, 0, 1, 1], alt: 'A snorkeller gliding over a school of fish in clear blue water', text: 'Sail to secluded snorkelling spots, where pristine coral gardens and a wide range of sea creatures wait to be discovered.' },
    { name: 'Dive Center at Plataran Menjangan', place: 'West Bali', img: 'enc-dive', water: [0, 0, 1, 1], alt: 'A diver above the coral reef of Menjangan', text: 'Dive West Bali’s underwater world with a certified PADI Dive Resort, in the surroundings of West Bali National Park.' },
    { name: 'Ocean Adventure', place: 'Komodo', img: 'enc-ocean', water: [0, 0.55, 1, 1], alt: 'A Plataran yacht cruising past a green island in Komodo', text: 'A 2-night island adventure: cruise iconic Komodo destinations, snorkel pristine waters and explore legendary islands.' },
    { name: 'Limestone Mirror Cave and Rangko Sea Pool', place: 'Labuan Bajo', img: 'enc-cave', water: [0.18, 0.52, 0.86, 0.98], alt: 'The turquoise sea pool inside Rangko cave', text: 'From the gleaming reflections of Batu Cermin cave to the turquoise Rangko sea pool, ending in a charming fisherman village.' },
    { name: 'Waterfall Tour Experience', place: 'Flores', img: 'enc-waterfall', water: [0.05, 0.6, 0.85, 1], alt: 'A waterfall pouring into a green pool in Flores', text: 'Trek to Cunca Lolos and Cunca Plias, hidden waterfalls of Flores, with lunch at a local restaurant.' },
    { name: 'Punthuk Setumbu Soft Trekking', place: 'Borobudur', img: 'enc-punthuk', alt: 'Morning mist over the forest seen from Punthuk Setumbu', text: 'A soft morning trek to the Punthuk Setumbu viewpoint, arranged from Plataran Borobudur.' },
  ],
  culinary: [
    { name: 'Bromo Sunrise Alfresco', place: 'Bromo', img: 'enc-bromo-alfresco', alt: 'Breakfast laid out above the clouds facing Mount Bromo', text: 'Enjoy the sunrise from a secluded spot in the highlands of Bromo, with breakfast laid out above the clouds.' },
    { name: 'Best Heritage Breakfast', place: 'Borobudur', img: 'enc-heritage-breakfast', alt: 'A guest at breakfast on a terrace facing the misty forest', text: 'Witness the sunrise, the embrace of the mountains and the grandeur of Borobudur Temple, all at once.' },
    { name: '‘Tapa Haju – Baju’ Bonfire BBQ Dinner', place: 'Komodo', img: 'enc-tapa-haju', alt: 'Seafood on a flaming beach barbecue grill', text: 'A traditional bonfire barbecue dinner on the beach, with Caci Dance and Rangkuk Alu performances.' },
    { name: 'Majestic Lunch by The Temple', place: 'Borobudur', img: 'enc-majestic-lunch', alt: 'Tiga Dari Restaurant opening onto a view of Borobudur Temple', text: 'A three-course lunch at Tiga Dari Restaurant, where refined dining meets a direct view of Borobudur Temple.' },
  ],
  culture: [
    { name: '‘Tiba Meka’ Welcoming Ceremony', place: 'Komodo', img: 'enc-tiba-meka', alt: 'Guests welcomed with a traditional ceremony at Plataran Komodo', text: 'The traditional welcoming ceremony that greets guests on arrival at Plataran Komodo.' },
    { name: 'Caci Dance & Rangkuk Alu', place: 'Komodo', img: 'enc-caci', alt: 'Caci dancers and Rangkuk Alu bamboo game on the beach at dusk', text: 'Traditional performances of Flores, staged on the beach with the ‘Tapa Haju – Baju’ bonfire dinner.' },
    { name: 'Pottery Village Tour by Andong', place: 'Borobudur', img: 'enc-andong', alt: 'An andong horse cart carrying guests along a palm-lined road', text: 'Ride an andong, a traditional horse cart, through the villages around Borobudur to the potters at work.' },
    { name: 'Unite for Coral Planting’s Serenade', place: 'Komodo', img: 'enc-coral', water: [0, 0, 1, 1], alt: 'Coral growing on the reef below the surface', text: 'Join Plataran’s Coral Planting Program, a marine conservation journey into a world of fragile beauty.' },
  ],
};

export const ENCOUNTER_TABS = [
  { id: 'adventure', name: 'Adventure' },
  { id: 'culinary', name: 'Culinary' },
  { id: 'culture', name: 'Culture' },
];

export const REGIONS = [
  { id: 'jakarta', name: 'Jakarta' },
  { id: 'bali', name: 'Bali' },
  { id: 'komodo', name: 'Komodo' },
  { id: 'borobudur', name: 'Borobudur' },
];

export const VENUES = [
  { id: 'dharmawangsa', region: 'jakarta', name: 'Plataran Dharmawangsa', img: 'dine-dharmawangsa', alt: 'The Joglo pavilion dining room at Plataran Dharmawangsa', facts: ['A 150-year-old heritage Joglo house', '“Best Indonesian Restaurant”, Indonesia Tatler', 'Up to 200 guests, daily 11 AM – 10 PM'] },
  { id: 'patio', region: 'jakarta', name: 'Patio Jakarta', img: 'dine-patio', alt: 'The dining room at Patio Jakarta set for dinner', facts: ['Modern European style in Kebayoran Baru', 'Private dining rooms, bar and lounge', 'Seating for up to 150 guests'] },
  { id: 'hutan-kota', region: 'jakarta', name: 'Hutan Kota by Plataran', img: 'dine-hutan-kota', alt: 'Hutan Kota by Plataran lit at night below the Jakarta skyline', facts: ['First opened to the public for the 2018 Asian Games', 'A garden venue in the heart of the city', 'Ceremonies, events and gatherings'] },
  { id: 'teras', region: 'jakarta', name: 'Teras by Plataran', img: 'dine-teras', alt: 'A Teras by Plataran eatery with vintage tiles', facts: ['Casual Peranakan-Asian eatery since 2016', 'Vintage floor tiles and antique typewriters', 'Outlets in malls across Jakarta'] },
  { id: 'the-view', region: 'bali', name: 'The View Munduk', img: 'dine-the-view', alt: 'The View restaurant in the hills of Munduk', facts: ['In Munduk, in Bali’s central highlands', 'An elevated view of the Java Sea and hills', 'Scenic countryside cuisine'] },
  { id: 'canggu', region: 'bali', name: 'Plataran Canggu', img: 'dine-canggu', alt: 'The dining room of Plataran Canggu', facts: ['Classic charm of Indonesian dining', 'A 100-year-old antique Joglo house', 'Weddings and celebrations'] },
  { id: 'atlantis-rock', region: 'komodo', name: 'Atlantis On The Rock', img: 'dine-atlantis-rock', alt: 'The deck of Atlantis On The Rock facing the islands of Labuan Bajo', facts: ['The best sunset point in Labuan Bajo', 'Wedding packages: buffet or Rijsttafel', 'Asian or Western catering'] },
  { id: 'atlantis-beach', region: 'komodo', name: 'Atlantis Beach Club', img: 'dine-atlantis-beach', alt: 'Atlantis Beach Club at sunset under the palms', facts: ['On Pantai Pede in Labuan Bajo', 'Known for its stunning sunset views', 'Oceanview sunset radiance'] },
  { id: 'beranda-eyang', region: 'borobudur', name: 'Beranda Eyang', img: 'dine-beranda-eyang', alt: 'The Joglo pavilion of Beranda Eyang in a garden', facts: ['A traditional Joglo home at Plataran Borobudur', 'Overlooking serene rice fields', 'Where childhood memories feel close again'] },
  { id: 'prego', region: 'borobudur', name: 'Prego Borobudur', img: 'dine-prego', alt: 'A private dining table under a chandelier at Prego Borobudur', facts: ['Italian dining at Plataran Borobudur', 'Private dining room with a wine wall', 'An elegant taste of Italy'] },
];

export const TRAIL = {
  title: 'Trail of National Parks',
  text: 'Three national parks, one journey: Bromo, West Bali and Komodo, starting where you choose.',
  komodo: [
    'Three nights in a Deluxe Garden Residence',
    '‘Tiba Meka’ welcoming ceremony',
    'Visit Melo Village and Tenun Baku Peduli House',
    '‘Tapa Haju – Baju’ bonfire BBQ with Caci Dance',
    'Airport transfers, breakfast and afternoon tea',
    'An activity at Lost Paradise',
  ],
};

export const TOPICS = ['Stay', 'Encounter', 'Wedding or event', 'Dining', 'Circle of Friends', 'Trail of National Parks'];

// Where each enquiry goes. Published contacts only; anything else goes to the head office.
export const CONTACTS = [
  { name: 'Plataran Komodo', email: 'reservation.komodo@plataran.com', phone: '+62 811 3900 2121' },
  { name: 'Plataran Menjangan', email: 'reservation.menjangan@plataran.com' },
  { name: 'Plataran L’Harmonie', phone: '+62 361 411 388', whatsapp: '628111556352', waLabel: '+62 8111 556 352' },
  { name: 'Plataran Ubud', email: 'reservation.ubud@plataran.com' },
  { name: 'Plataran Borobudur', email: 'reservation.borobudur@plataran.com' },
  { name: 'Plataran Bromo', email: 'reservation.bromo@plataran.com', whatsapp: '628113088849', waLabel: '+62 811 308 8849 (text only)' },
  { name: 'Private Cruises', email: 'privatecruises@plataran.com', whatsapp: '628113827763',waLabel: '+62 811 3827 763' },
  { name: 'Plataran Dharmawangsa', phone: '+62 21 290 44 167' },
];

export const PROPERTIES = [
  'Plataran Komodo', 'Private Cruises Komodo', 'Plataran Menjangan', 'Menjangan Ecolodge', 'Private Cruises Menjangan',
  'Plataran L’Harmonie – West Bali', 'Plataran Ubud', 'Villa Canggu by Plataran', 'Plataran Borobudur', 'Plataran Heritage Borobudur',
  'Plataran Bromo', 'Plataran Puncak Suites', 'Plataran Puncak Villas', 'Plataran Dharmawangsa', 'Patio Jakarta', 'Hutan Kota by Plataran',
  'Teras by Plataran', 'The View Munduk', 'Plataran Canggu', 'Atlantis On The Rock', 'Atlantis Beach Club', 'Beranda Eyang', 'Prego Borobudur',
];

// Which contact receives an enquiry about a property
export function routeFor(property = '') {
  const p = property.toLowerCase();
  const find = (n) => CONTACTS.find((c) => c.name === n);
  if (p.includes('cruise')) return find('Private Cruises');
  if (p.includes('harmonie')) return find('Plataran L’Harmonie');
  if (p.includes('komodo') || p.includes('atlantis')) return find('Plataran Komodo');
  if (p.includes('menjangan') || p.includes('ecolodge')) return find('Plataran Menjangan');
  if (p.includes('ubud')) return find('Plataran Ubud');
  if (p.includes('borobudur') || p.includes('beranda') || p.includes('prego')) return find('Plataran Borobudur');
  if (p.includes('bromo')) return find('Plataran Bromo');
  return null;
}
