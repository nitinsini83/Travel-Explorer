const axios = require('axios');

function getGeoapifyKey() {
  return process.env.GEOAPIFY_API_KEY || '';
}

function ensureGeoapifyKey(res) {
  if (!getGeoapifyKey()) {
    res.status(500).json({ error: 'GEOAPIFY_API_KEY is not configured' });
    return false;
  }
  return true;
}

function mapGeoapifyToCategory(categories = []) {
  const set = new Set(categories);
  if ([...set].some((c) => c.startsWith('accommodation'))) return 'hotel';
  if ([...set].some((c) => c.startsWith('catering'))) return 'restaurant';
  return 'attraction';
}

function mapGeoapifyFeature(f) {
  const p = f?.properties || {};
  return {
    id: p.place_id,
    name: p.name || p.address_line1 || p.formatted || 'Place',
    rating: p.rating || null,
    userRatingsTotal: p.user_ratings_total || 0,
    vicinity: p.formatted || [p.address_line1, p.address_line2].filter(Boolean).join(', '),
    location: { lat: p.lat, lng: p.lon },
    types: p.categories || [],
    category: mapGeoapifyToCategory(p.categories || []),
    photoReference: null,
  };
}

async function geoapifyAutocomplete(q) {
  const key = getGeoapifyKey();
  if (!key) return [];
  const { data } = await axios.get('https://api.geoapify.com/v1/geocode/autocomplete', {
    params: { text: q, limit: 8, type: 'city', apiKey: key },
  });
  const features = data.features || [];
  return features.map((f) => {
    const p = f.properties || {};
    return {
      id: p.place_id,
      description: p.formatted || p.address_line1 || p.name,
      mainText: p.city || p.name || p.address_line1 || p.formatted,
      secondaryText: [p.state, p.country].filter(Boolean).join(', '),
      lat: p.lat,
      lng: p.lon,
    };
  });
}

async function geoapifyPlacesNearby({ lat, lng, radiusMeters, categories }) {
  const key = getGeoapifyKey();
  if (!key) return [];
  const { data } = await axios.get('https://api.geoapify.com/v2/places', {
    params: {
      categories,
      filter: `circle:${lng},${lat},${radiusMeters}`,
      bias: `proximity:${lng},${lat}`,
      limit: 20,
      apiKey: key,
    },
  });
  return (data.features || []).map(mapGeoapifyFeature);
}

exports.autocomplete = async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) return res.status(400).json({ error: 'q is required' });

  try {
    if (!ensureGeoapifyKey(res)) return;
    const suggestions = await geoapifyAutocomplete(q);
    return res.json({ suggestions, status: 'OK', provider: 'geoapify' });
  } catch (err) {
    return res.status(502).json({ error: 'Autocomplete failed', details: err.message });
  }
};

exports.searchNearby = async (req, res) => {
  const { lat, lng, radius } = req.query;
  if (!lat || !lng) return res.status(400).json({ error: 'lat and lng are required' });

  const searchRadius = Number(radius) || 5000;

  try {
    if (!ensureGeoapifyKey(res)) return;
    const [hotels, attractions, restaurants] = await Promise.all([
      geoapifyPlacesNearby({
        lat,
        lng,
        radiusMeters: searchRadius,
        categories: 'accommodation.hotel,accommodation.guest_house',
      }),
      geoapifyPlacesNearby({
        lat,
        lng,
        radiusMeters: searchRadius,
        categories: 'tourism,tourism.attraction,entertainment.museum,leisure.park',
      }),
      geoapifyPlacesNearby({
        lat,
        lng,
        radiusMeters: searchRadius,
        categories: 'tourism,tourism.attraction,entertainment.museum,leisure.park,building.historic,heritage,entertainment',
      }),
    ]);

    return res.json({ hotels, attractions, restaurants });
  } catch (err) {
    return res.status(502).json({ error: 'Nearby search failed', details: err.message });
  }
};

exports.getDetails = async (req, res) => {
  const id = (req.query.id || '').trim();
  if (!id) return res.status(400).json({ error: 'id is required' });

  try {
    if (!ensureGeoapifyKey(res)) return;
    const key = getGeoapifyKey();
    const { data } = await axios.get('https://api.geoapify.com/v2/place-details', {
      params: { id, apiKey: key },
    });
    const f = data.features?.[0];
    if (!f) return res.status(404).json({ error: 'Place not found' });
    const p = f.properties || {};
    return res.json({
      id: p.place_id,
      name: p.name || p.address_line1 || p.formatted || 'Place',
      address: p.formatted || [p.address_line1, p.address_line2].filter(Boolean).join(', '),
      rating: p.rating || null,
      userRatingsTotal: p.user_ratings_total || 0,
      location: { lat: p.lat, lng: p.lon },
      types: p.categories || [],
      category: mapGeoapifyToCategory(p.categories || []),
      openingHours: Array.isArray(p.opening_hours) ? p.opening_hours : [],
      website: p.website || p.datasource?.raw?.website || '',
      phone: p.datasource?.raw?.phone || '',
      photos: [],
    });
  } catch (err) {
    return res.status(502).json({ error: 'Place details failed', details: err.message });
  }
};

exports.getPhoto = async (req, res) => {
  return res.status(410).json({
    error: 'Photo endpoint removed (Google Places removed).',
  });
};

exports.geocode = async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) return res.status(400).json({ error: 'q is required' });

  try {
    if (ensureGeoapifyKey(res)) {
      const suggestions = await geoapifyAutocomplete(q);
      const top = suggestions[0];
      if (top?.lat != null && top?.lng != null) {
        return res.json({
          description: top.description,
          location: { lat: top.lat, lng: top.lng },
          placeId: top.id,
          status: 'OK',
          provider: 'geoapify',
        });
      }
    }

    // Fallback geocoder (works without billing, no key needed)
    const fallback = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
      params: { name: q, count: 1 },
    });
    const alt = fallback.data?.results?.[0];
    if (alt) {
      return res.json({
        description: `${alt.name}${alt.country ? `, ${alt.country}` : ''}`,
        location: { lat: alt.latitude, lng: alt.longitude },
        placeId: null,
        status: 'FALLBACK_OPEN_METEO',
        provider: 'open-meteo',
      });
    }
    return res.status(404).json({ error: 'No geocoding result found' });
  } catch (err) {
    return res.status(502).json({ error: 'Geocoding failed', details: err.message });
  }
};
