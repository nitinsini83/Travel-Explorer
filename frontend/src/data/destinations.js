export const DESTINATIONS = [
  {
    slug: 'santorini',
    name: 'Santorini',
    country: 'Greece',
    locationLabel: 'Santorini, Greece',
    image:
      'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?auto=format&fit=crop&q=80&w=1600',
    description:
      'Whitewashed villages, blue-domed churches, and sunset caldera views. Santorini is iconic for cliffside strolls in Oia, volcanic beaches, and unforgettable golden-hour dining.',
    coords: { lat: 36.3932, lng: 25.4615 },
    popularAttractions: [
      'Oia sunset viewpoints',
      'Fira cliff walk',
      'Red Beach & Akrotiri',
      'Santo Wines (winery tasting)',
      'Caldera cruise to Nea Kameni',
    ],
    travelTips: [
      'Visit Oia early morning to avoid crowds.',
      'Bring comfortable shoes—lots of steps and cobblestones.',
      'Book restaurants and sunset cruises ahead in peak season.',
      'Stay near Fira for easier transport across the island.',
    ],
    rating: 4.8,
    reviews: [
      { author: 'Aditi', text: 'Sunsets are unreal. Oia at sunrise was the best decision.' },
      { author: 'Rahul', text: 'Great food, great views. Pack good walking shoes.' },
    ],
  },
  {
    slug: 'bali',
    name: 'Bali',
    country: 'Indonesia',
    locationLabel: 'Bali, Indonesia',
    image:
      'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&q=80&w=1600',
    description:
      'A tropical mix of beaches, temples, waterfalls, and cafés—Bali is perfect for slow mornings, surf sessions, and sunset rituals. Split time between Ubud and the coast for the full vibe.',
    coords: { lat: -8.4095, lng: 115.1889 },
    popularAttractions: [
      'Ubud rice terraces (Tegallalang)',
      'Uluwatu Temple & Kecak dance',
      'Nusa Penida day trip',
      'Seminyak beach sunsets',
      'Waterfalls around Munduk',
    ],
    travelTips: [
      'Use a scooter only if you’re confident; otherwise hire a driver.',
      'Carry cash for small shops and temple donations.',
      'Respect temple dress code (sarong) and local customs.',
      'Plan an early start for Nusa Penida to avoid queues.',
    ],
    rating: 4.7,
    reviews: [
      { author: 'Neha', text: 'Ubud was peaceful, and Uluwatu at sunset was stunning.' },
      { author: 'Karan', text: 'Great mix of nature + cafés. Driver for a day is worth it.' },
    ],
  },
  {
    slug: 'kyoto',
    name: 'Kyoto',
    country: 'Japan',
    locationLabel: 'Kyoto, Japan',
    image:
      'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&q=80&w=1600',
    description:
      'Ancient temples, bamboo forests, and tea houses define Kyoto. Wander through historic districts, catch a geisha performance, and admire seasonal blooms in classical gardens.',
    coords: { lat: 35.0116, lng: 135.7681 },
    popularAttractions: [
      'Fushimi Inari Shrine',
      'Kinkaku-ji (Golden Pavilion)',
      'Arashiyama Bamboo Grove',
      'Gion historic district',
      'Nijo Castle',
    ],
    travelTips: [
      'Carry cash for small temples and local shops.',
      'Rent a bicycle to explore quieter neighborhoods.',
      'Book a tea ceremony or kimono experience in advance.',
      'Visit in spring for cherry blossoms or fall for maple leaves.',
    ],
    rating: 4.9,
    reviews: [
      { author: 'Mina', text: 'Kyoto felt like stepping back in time—serene, beautiful, and endlessly charming.' },
      { author: 'Ethan', text: 'The temple gardens and lantern-lit alleys were unforgettable.' },
    ],
  },
  {
    slug: 'reykjavik',
    name: 'Reykjavik',
    country: 'Iceland',
    locationLabel: 'Reykjavik, Iceland',
    image:
      'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&q=80&w=1600',
    description:
      'Reykjavik blends Nordic cool with wild landscapes. From colorful city streets to geothermal pools and northern lights, it is a gateway to Iceland’s dramatic natural scenery.',
    coords: { lat: 64.1466, lng: -21.9426 },
    popularAttractions: [
      'Blue Lagoon',
      'Hallgrímskirkja Church',
      'Golden Circle day tour',
      'Harpa Concert Hall',
      'Northern Lights viewing',
    ],
    travelTips: [
      'Pack warm layers and waterproof clothing year-round.',
      'Book popular tours and the Blue Lagoon early.',
      'Rent a car to explore beyond the city’s limits.',
      'Keep an eye on daylight hours in winter and summer.',
    ],
    rating: 4.8,
    reviews: [
      { author: 'Luis', text: 'Reykjavik is a cozy city with incredible access to otherworldly nature.' },
      { author: 'Anna', text: 'The geothermal pools and midnight sun were highlight experiences.' },
    ],
  },
  {
    slug: 'madeira',
    name: 'Madeira',
    country: 'Portugal',
    locationLabel: 'Madeira, Portugal',
    image:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=1600',
    description:
      'Dramatic volcanic cliffs, coastal hikes, and mild weather make Madeira a trending destination for nature lovers and outdoor adventurers.',
    coords: { lat: 32.7607, lng: -16.9595 },
    popularAttractions: [
      'Ponta de São Lourenço',
      'Levada trails',
      'Funchal historic center',
      'Cabo Girão skywalk',
      'Whale watching tours',
    ],
    travelTips: [
      'Bring layers for variable mountain weather.',
      'Book a guided levada hike for the best views.',
      'Taste local poncha and fresh seafood.',
      'Rent a car to explore remote coastal roads.',
    ],
    rating: 4.8,
    reviews: [
      { author: 'Sofia', text: 'The hiking and views were unforgettable.' },
      { author: 'Luca', text: 'A perfect mix of adventure and calm seaside scenery.' },
    ],
  },
  {
    slug: 'tbilisi',
    name: 'Tbilisi',
    country: 'Georgia',
    locationLabel: 'Tbilisi, Georgia',
    image:
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&q=80&w=1600',
    description:
      'A rising cultural hotspot with a unique mix of European and Asian influence, celebrated for wine, historic neighborhoods, and vibrant food culture.',
    coords: { lat: 41.7151, lng: 44.8271 },
    popularAttractions: [
      'Narikala Fortress',
      'Old Town sulfur baths',
      'Rustaveli Avenue',
      'Georgian wine bars',
      'Tbilisi Botanical Garden',
    ],
    travelTips: [
      'Sample khachapuri and local wines.',
      'Take the funicular for city views.',
      'Explore the winding old town streets by foot.',
      'Bring comfortable shoes for steep alleys.',
    ],
    rating: 4.7,
    reviews: [
      { author: 'Nino', text: 'Amazing food and atmosphere at every corner.' },
      { author: 'Alex', text: 'Tbilisi is warm, cultural, and full of surprises.' },
    ],
  },
  {
    slug: 'chicago',
    name: 'Chicago',
    country: 'USA',
    locationLabel: 'Chicago, USA',
    image:
      'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&q=80&w=1600',
    description:
      'A trending urban destination fueled by iconic architecture, food, festivals, and lakefront energy for modern city explorers.',
    coords: { lat: 41.8781, lng: -87.6298 },
    popularAttractions: [
      'Millennium Park',
      'River architecture cruises',
      'Navy Pier',
      'Art Institute of Chicago',
      'Magnificent Mile',
    ],
    travelTips: [
      'Book an architecture cruise early.',
      'Try deep dish pizza and local street food.',
      'Explore the lakefront trail for skyline views.',
      'Visit during festival season for live music and culture.',
    ],
    rating: 4.6,
    reviews: [
      { author: 'Mia', text: 'The city felt electric and the architecture was stunning.' },
      { author: 'Jason', text: 'Chicago’s food and waterfront were highlights.' },
    ],
  },
  {
    slug: 'okinawa',
    name: 'Okinawa',
    country: 'Japan',
    locationLabel: 'Okinawa, Japan',
    image:
      'https://images.unsplash.com/photo-1519821172141-b8692f9c0a4f?auto=format&fit=crop&q=80&w=1600',
    description:
      'A tropical island getaway known for coral reefs, turquoise beaches, and the rich Ryukyu culture of southern Japan.',
    coords: { lat: 26.3344, lng: 127.8056 },
    popularAttractions: [
      'Kabira Bay',
      'Shurijo Castle',
      'Churaumi Aquarium',
      'Kerama Island snorkeling',
      'Okinawa cuisine markets',
    ],
    travelTips: [
      'Book snorkeling and reef tours ahead of time.',
      'Sample local awamori and seafood dishes.',
      'Spend time on both beaches and cultural sites.',
      'Use ferries to visit nearby islands for hidden coves.',
    ],
    rating: 4.8,
    reviews: [
      { author: 'Yuki', text: 'The beaches were paradise and the culture was so warm.' },
      { author: 'Sara', text: 'A relaxing island escape with gorgeous reefs.' },
    ],
  },
  {
    slug: 'phu-quoc',
    name: 'Phu Quoc',
    country: 'Vietnam',
    locationLabel: 'Phu Quoc, Vietnam',
    image:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=1600',
    description:
      'A fast-growing tropical island with white sands, affordable luxury resorts, and a chilled beach vibe ideal for budget luxury travelers.',
    coords: { lat: 10.2098, lng: 103.9681 },
    popularAttractions: [
      'Long Beach',
      'Phu Quoc Night Market',
      'Sao Beach',
      'Vinpearl Safari',
      'Fish sauce village tours',
    ],
    travelTips: [
      'Choose a beachfront resort for sunset access.',
      'Try fresh seafood and local markets.',
      'Rent a scooter to explore hidden beaches.',
      'Book tours before peak season.',
    ],
    rating: 4.7,
    reviews: [
      { author: 'Linh', text: 'A fantastic island escape with great value.' },
      { author: 'Owen', text: 'Perfect for beach time and relaxation.' },
    ],
  },
  {
    slug: 'abu-dhabi',
    name: 'Abu Dhabi',
    country: 'UAE',
    locationLabel: 'Abu Dhabi, UAE',
    image:
      'https://images.unsplash.com/photo-1500534314209-a26c7f5c2f07?auto=format&fit=crop&q=80&w=1600',
    description:
      'A modern luxury destination with cultural landmarks, lavish experiences, and a rapidly growing reputation for high-end travel.',
    coords: { lat: 24.4539, lng: 54.3773 },
    popularAttractions: [
      'Sheikh Zayed Grand Mosque',
      'Louvre Abu Dhabi',
      'Yas Island',
      'Qasr Al Watan',
      'Desert adventures',
    ],
    travelTips: [
      'Dress respectfully at cultural sites.',
      'Book museum and mosque visits ahead.',
      'Spend an evening on the Corniche.',
      'Combine city sightseeing with desert tours.',
    ],
    rating: 4.8,
    reviews: [
      { author: 'Hannah', text: 'Luxury and culture were both outstanding here.' },
      { author: 'Omar', text: 'The mosque and museums were breathtaking.' },
    ],
  },
  {
    slug: 'vienna',
    name: 'Vienna',
    country: 'Austria',
    locationLabel: 'Vienna, Austria',
    image:
      'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&q=80&w=1600',
    description:
      'A cultural city trending for classical music, historic palaces, and cozy café culture—perfect for art and history lovers.',
    coords: { lat: 48.2082, lng: 16.3738 },
    popularAttractions: [
      'Schönbrunn Palace',
      'St. Stephen’s Cathedral',
      'Belvedere Museum',
      'Viennese coffee houses',
      'Museum Quarter',
    ],
    travelTips: [
      'Book a concert for an evening of classical music.',
      'Sample sachertorte in a historic café.',
      'Use the city transit pass to save on travel.',
      'Walk the palace gardens for free scenery.',
    ],
    rating: 4.9,
    reviews: [
      { author: 'Elena', text: 'Vienna was elegant, historic, and incredibly charming.' },
      { author: 'Noah', text: 'The museums and coffee houses were exceptional.' },
    ],
  },
  {
    slug: 'taghazout',
    name: 'Taghazout',
    country: 'Morocco',
    locationLabel: 'Taghazout, Morocco',
    image:
      'https://images.unsplash.com/photo-1519125323398-675f0ddb6308?auto=format&fit=crop&q=80&w=1600',
    description:
      'An emerging surf and wellness destination with laid-back beaches, yoga retreats, and a relaxed coastal rhythm.',
    coords: { lat: 30.5333, lng: -9.7 },
    popularAttractions: [
      'Anchor Point surf spot',
      'Yoga and wellness retreats',
      'Paradise Valley',
      'Beach cafés',
      'Coastal hiking trails',
    ],
    travelTips: [
      'Book surf lessons ahead of busy weekends.',
      'Bring reef-safe sunscreen and light layers.',
      'Try local seafood and mint tea.',
      'Explore nearby valleys for quiet hiking.',
    ],
    rating: 4.6,
    reviews: [
      { author: 'Maya', text: 'A perfect surf and chill escape with great sunsets.' },
      { author: 'Karim', text: 'Beautiful beaches and calm vibes.' },
    ],
  },
  {
    slug: 'recife',
    name: 'Recife',
    country: 'Brazil',
    locationLabel: 'Recife, Brazil',
    image:
      'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&q=80&w=1600',
    description:
      'A rising cultural and coastal city known for colorful architecture, beaches, and a joyful carnival spirit.',
    coords: { lat: -8.0476, lng: -34.8770 },
    popularAttractions: [
      'Boa Viagem Beach',
      'Recife Antigo',
      'Instituto Ricardo Brennand',
      'Olinda day trip',
      'Carnival events',
    ],
    travelTips: [
      'Explore historic neighborhoods and beachfront areas.',
      'Bring insect repellent for evenings.',
      'Try local seafood and juices.',
      'Visit nearby Olinda for colonial charm.',
    ],
    rating: 4.5,
    reviews: [
      { author: 'Lucas', text: 'Lively, colorful, and full of music.' },
      { author: 'Ana', text: 'Great beach culture and nightlife energy.' },
    ],
  },
  {
    slug: 'alghero',
    name: 'Alghero',
    country: 'Italy',
    locationLabel: 'Alghero, Italy',
    image:
      'https://images.unsplash.com/photo-1473187983305-f615310e7daa?auto=format&fit=crop&q=80&w=1600',
    description:
      'A fast-growing Sardinian gem with medieval charm, beautiful beaches, and a relaxed coastal atmosphere.',
    coords: { lat: 40.5607, lng: 8.3190 },
    popularAttractions: [
      'Neptune’s Grotto',
      'Old city walls',
      'Lungomare promenade',
      'Coral markets',
      'Le Bombarde beach',
    ],
    travelTips: [
      'Visit in shoulder season to avoid crowds.',
      'Take a boat trip to nearby sea caves.',
      'Dine on seafood at the marina.',
      'Stroll the medieval streets at sunset.',
    ],
    rating: 4.7,
    reviews: [
      { author: 'Giulia', text: 'A peaceful and beautiful Sardinian escape.' },
      { author: 'Marco', text: 'Medieval streets and seaside views were magical.' },
    ],
  },
];

export function getDestinationBySlug(slug) {
  return DESTINATIONS.find((d) => d.slug === slug) || null;
}

