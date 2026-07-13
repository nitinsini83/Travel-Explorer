const Booking = require('../models/Booking');
const axios = require('axios');

const FSQ_API_VERSION = process.env.FSQ_API_VERSION || '2025-06-17';
const LITE_API_BASE_URL = process.env.LITE_API_BASE_URL || 'https://api.liteapi.travel/v3.0';

function getFsqHeaders() {
    const key = (process.env.FOURSQUARE_API_KEY || '').trim();
    if (!key) throw new Error('FOURSQUARE_API_KEY is not set');

    return {
        // Foursquare Places API (current) uses service keys via Bearer auth.
        Authorization: `Bearer ${key.replace(/^Bearer\s+/i, '').trim()}`,
        'X-Places-Api-Version': FSQ_API_VERSION,
        accept: 'application/json',
    };
}

const FSQ_BASE_URL = 'https://places-api.foursquare.com';

function normalizePlace(place) {
    if (!place || typeof place !== 'object') return place;
    const lat = place.latitude ?? place.geocodes?.main?.latitude;
    const lng = place.longitude ?? place.geocodes?.main?.longitude;
    return {
        ...place,
        fsq_id: place.fsq_id || place.fsq_place_id,
        geocodes: place.geocodes || (lat != null && lng != null ? { main: { latitude: lat, longitude: lng } } : undefined),
    };
}

async function getWikiImage(query) {
    try {
        const titleRes = await axios.get('https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=' + encodeURIComponent(query) + '&utf8=&format=json', {
            headers: { 'User-Agent': 'TravelExplorer/1.0' }
        });
        if (!titleRes.data.query.search.length) return null;
        
        const title = titleRes.data.query.search[0].title;
        const imgRes = await axios.get('https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&format=json&piprop=original&titles=' + encodeURIComponent(title), {
            headers: { 'User-Agent': 'TravelExplorer/1.0' }
        });
        
        const pages = imgRes.data.query.pages;
        const pageId = Object.keys(pages)[0];
        return pages[pageId].original?.source || null;
    } catch (err) {
        console.error("Wiki fetch error", err.message);
    }
    return null;
}

async function resolveCountryCodeFromCity(city) {
    try {
        const geoRes = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
            params: { name: city, count: 1 }
        });
        return geoRes.data?.results?.[0]?.country_code || null;
    } catch (err) {
        return null;
    }
}

exports.searchHotels = async (req, res) => {
    const { city } = req.query;
    try {
        if (!city) return res.status(400).json({ error: "City is required" });

        const liteApiKey = (process.env.LITE_API_KEY || '').trim();
        if (liteApiKey) {
            try {
                const countryCode = (await resolveCountryCodeFromCity(city)) || 'ES';
                const liteRes = await axios.get(`${LITE_API_BASE_URL}/data/hotels`, {
                    headers: { 'X-API-Key': liteApiKey },
                    params: { cityName: city, countryCode }
                });

                const liteHotels = Array.isArray(liteRes.data?.data) ? liteRes.data.data : [];
                const mappedLiteHotels = liteHotels.map((h) => ({
                    fsq_id: String(h.id || h.hotelId || h.name),
                    name: h.name || h.hotelName || 'Hotel',
                    geocodes: {
                        main: {
                            latitude: h.latitude ?? h.lat ?? h.location?.latitude ?? null,
                            longitude: h.longitude ?? h.lng ?? h.location?.longitude ?? null
                        }
                    },
                    categories: [{ name: 'Hotel' }],
                    location: {
                        formatted_address: h.address || h.fullAddress || city,
                        locality: h.city || city,
                        country: h.country || null,
                        country_code: h.countryCode || countryCode
                    },
                    rating: h.rating || h.starRating || null,
                    imageUrl: h.main_photo || h.imageUrl || h.image || null,
                    amenities: h.amenities || []
                }));

                if (mappedLiteHotels.length) {
                    return res.json(mappedLiteHotels);
                }
            } catch (liteErr) {
                console.error("LiteAPI Error (Hotels):", liteErr.response?.data || liteErr.message);
            }
        }

        const response = await axios.get(`${FSQ_BASE_URL}/places/search`, {
            headers: getFsqHeaders(),
            params: {
                near: city,
                query: 'hotel',
                limit: 15
            }
        });

        const mappedResults = await Promise.all((response.data.results || []).map(async (hotel) => {
            hotel = normalizePlace(hotel);
            const imageUrl = await getWikiImage(`${hotel.name} ${city}`);
            return {
                ...hotel,
                imageUrl
            };
        }));

        res.json(mappedResults);
    } catch (err) {
        // If Foursquare fails, fallback to mock data successfully.
        console.error("Foursquare API Error (Hotels):", err.response?.data || err.message);
        const mockHotels = [
            { fsq_id: "mock1", name: "Grand Resort " + city, geocodes: { main: { latitude: 35.68, longitude: 139.76 } }, categories: [{name: "Hotel"}], location: { formatted_address: "123 Main St" }, imageUrl: "https://images.unsplash.com/photo-1566073771259-6a8506099945?fit=crop&w=800&q=80" },
            { fsq_id: "mock2", name: "City Plaza " + city, geocodes: { main: { latitude: 35.69, longitude: 139.75 } }, categories: [{name: "Hotel"}], location: { formatted_address: "456 Center Ave" }, imageUrl: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?fit=crop&w=800&q=80" }
        ];
        return res.json(mockHotels);
    }
};

exports.searchRestaurants = async (req, res) => {
    const { city } = req.query;
    try {
        if (!city) return res.status(400).json({ error: "City is required" });
        
        const response = await axios.get(`${FSQ_BASE_URL}/places/search`, {
            headers: getFsqHeaders(),
            params: { near: city, query: 'restaurant', limit: 15 }
        });
        
        const mappedResults = await Promise.all((response.data.results || []).map(async (spot) => {
            spot = normalizePlace(spot);
            const imageUrl = await getWikiImage(`${spot.name} ${city}`);
            return {
                ...spot,
                imageUrl
            };
        }));

        res.json(mappedResults);
    } catch (err) {
        console.error("Foursquare API Error (Restaurants):", err.response?.data || err.message);
        const mockRestaurants = [
            { fsq_id: "mockr1", name: `Popular Eatery ${city}`, geocodes: { main: { latitude: 35.68, longitude: 139.76 } }, categories: [{ name: "Restaurant" }], location: { formatted_address: "1 Food St" }, imageUrl: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?fit=crop&w=800&q=80" },
            { fsq_id: "mockr2", name: `City Bites ${city}`, geocodes: { main: { latitude: 35.69, longitude: 139.75 } }, categories: [{ name: "Restaurant" }], location: { formatted_address: "2 Tasty Ave" }, imageUrl: "https://images.unsplash.com/photo-1552566626-52f8b828add9?fit=crop&w=800&q=80" }
        ];
        return res.json(mockRestaurants);
    }
};

exports.searchAttractions = async (req, res) => {
    const { city } = req.query;
    try {
        if (!city) return res.status(400).json({ error: "City is required" });
        
        const response = await axios.get(`${FSQ_BASE_URL}/places/search`, {
            headers: getFsqHeaders(),
            params: { near: city, categories: '4bf58dd8d48988d12d941735,4deefb944765f83613cdba6e,4bf58dd8d48988d181941735', limit: 15 }
        });
        
        const mappedResults = await Promise.all((response.data.results || []).map(async (spot) => {
            spot = normalizePlace(spot);
            const imageUrl = await getWikiImage(`${spot.name} ${city}`);
            return {
                ...spot,
                imageUrl
            };
        }));

        res.json(mappedResults);
    } catch (err) {
        console.error("Foursquare API Error (Attractions):", err.response?.data || err.message);
        const mockAttractions = [
            { fsq_id: "mocka1", name: `Main Landmark ${city}`, geocodes: { main: { latitude: 35.68, longitude: 139.76 } }, categories: [{ name: "Attraction" }], location: { formatted_address: "1 Landmark Rd" }, imageUrl: "https://images.unsplash.com/photo-1549880338-65dd4bc8a023?fit=crop&w=800&q=80" },
            { fsq_id: "mocka2", name: `City Museum ${city}`, geocodes: { main: { latitude: 35.69, longitude: 139.75 } }, categories: [{ name: "Museum" }], location: { formatted_address: "2 History Blvd" }, imageUrl: "https://images.unsplash.com/photo-1518998053901-5348d3961a04?fit=crop&w=800&q=80" }
        ];
        return res.json(mockAttractions);
    }
};

exports.getHotelDetails = async (req, res) => {
    const { id } = req.params;
    try {
        const response = await axios.get(`${FSQ_BASE_URL}/places/${id}`, {
            headers: getFsqHeaders(),
        });
        
        const h = normalizePlace(response.data);
        const imageUrl = await getWikiImage(`${h.name} ${h.location?.locality || ''}`);
        const mappedHotel = {
            ...h,
            imageUrl
        };

        res.json(mappedHotel);
    } catch (err) {
        console.error("Foursquare API Error (Hotel Details):", err.message);
        const mockDetail = {
            fsq_id: id,
            name: "Mock Hotel Details",
            location: { formatted_address: "123 Mockingbird Lane", locality: "Mock City" },
            rating: 8.5,
            description: "A beautiful mock hotel provided for offline testing.",
            imageUrl: "https://images.unsplash.com/photo-1566073771259-6a8506099945?fit=crop&w=800&q=80"
        };
        return res.json(mockDetail);
    }
};

exports.getHotelPhotos = async (req, res) => {
    try {
        const { id } = req.params;
        const response = await axios.get(`${FSQ_BASE_URL}/places/${id}/photos`, {
            headers: getFsqHeaders(),
            params: { limit: 5 }
        });
        res.json(response.data);
    } catch (err) {
        console.error("Foursquare API Error (Hotel Photos):", err.message);
        return res.json([
            { prefix: "https://images.unsplash.com/photo-1566073771259", suffix: "-6a8506099945?fit=crop&w=800&q=80" },
            { prefix: "https://images.unsplash.com/photo-1520250497591", suffix: "-112f2f40a3f4?fit=crop&w=800&q=80" }
        ]);
    }
};

exports.createBooking = async (req, res) => {
    try {
        const { hotelId, placeId, hotelName, checkIn, checkOut, guests, totalPrice, paymentStatus, bookingStatus } = req.body;
        const resolvedHotelId = hotelId || placeId;
        if (!resolvedHotelId) return res.status(400).json({ error: 'hotelId is required' });
        const newBooking = new Booking({
            userId: req.user.id,
            hotelId: resolvedHotelId,
            hotelName,
            checkIn,
            checkOut,
            guests,
            totalPrice,
            paymentStatus: paymentStatus || 'pending',
            bookingStatus: bookingStatus || 'pending'
        });
        await newBooking.save();
        res.status(201).json(newBooking);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getUserBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ userId: req.user.id }).sort({ createdAt: -1 });
        res.json(bookings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.deleteBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const booking = await Booking.findOneAndDelete({ _id: id, userId: req.user.id });
        if (!booking) return res.status(404).json({ error: "Booking not found" });
        res.json({ message: "Booking cancelled successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
