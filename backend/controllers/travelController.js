const axios = require('axios');
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';
const FSQ_API_VERSION = process.env.FSQ_API_VERSION || '2025-06-17';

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

exports.getRecommendations = async (req, res) => {
    try {
        const response = await axios.get(`${ML_SERVICE_URL}/api/ai/recommendations`);
        res.status(200).json(response.data);
    } catch (err) {
        // Graceful fallback so recommendations UI keeps working when ML service is unavailable.
        const fallback = [
            { id: 1, topic: "Historical Sites", name: "ROME, ITALY", title: "The Eternal City", image: "https://images.unsplash.com/photo-1552832230-c0197dd311b5" },
            { id: 2, topic: "Historical Sites", name: "KYOTO, JAPAN", title: "Ancient Temples", image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e" }
        ];
        res.status(200).json(fallback);
    }
};

exports.chatWthAI = async (req, res) => {
    try {
        const { message } = req.body;
        const response = await axios.post(
            `${ML_SERVICE_URL}/api/ai/chat`,
            { message },
            // ML service may retry Gemini on transient 5xx; allow enough headroom.
            { timeout: 45000 }
        );
        res.status(200).json(response.data);
    } catch (err) {
        const details = err.response?.data?.error || err.message;
        const isConnectivityError =
            err.code === 'ECONNREFUSED' ||
            err.code === 'ETIMEDOUT' ||
            err.code === 'ECONNABORTED' ||
            /timeout|connect|network/i.test(details || '');

        if (isConnectivityError) {
            return res.status(200).json({
                response: "AI service is temporarily unavailable. You can still explore destinations, hotels, and maps while it reconnects. Please try your question again in a minute.",
                destination: null,
                fallback: true
            });
        }

        if (/api key not valid|api_key_invalid/i.test(details || '')) {
            return res.status(502).json({
                error: 'Gemini API key is invalid.',
                details
            });
        }

        res.status(502).json({ error: 'Failed to communicate with ML service', details });
    }
};

exports.translate = async (req, res) => {
    try {
        const { text, targetLang } = req.body;
        const response = await axios.post(`${ML_SERVICE_URL}/api/ai/translate`, { text, targetLang });
        res.status(200).json(response.data);
    } catch (err) {
        res.status(500).json({ error: 'AI Translation Service Failed', details: err.message });
    }
};

exports.getPlaces = async (req, res) => {
    try {
        const { query, near, limit } = req.query;
        const response = await axios.get('https://places-api.foursquare.com/places/search', {
            headers: getFsqHeaders(),
            params: {
                query: query || 'tourist',
                near: near || 'Tokyo',
                limit: limit || 10
            }
        });
        const results = (response.data.results || []).map(normalizePlace);
        res.status(200).json({ ...response.data, results });
    } catch (err) {
        // Fallback for missing/bad API key on v3: Mock response so the map doesn't break
        console.error("Foursquare API Error:", err.response?.data || err.message);
        const mockPlaces = {
            results: [
                { fsq_id: "mockp1", name: "Tokyo Tower", geocodes: { main: { latitude: 35.6586, longitude: 139.7454 } }, categories: [{name: "Attraction"}], location: { formatted_address: "Minato City, Tokyo" } },
                { fsq_id: "mockp2", name: "Senso-ji Temple", geocodes: { main: { latitude: 35.7148, longitude: 139.7967 } }, categories: [{name: "Attraction"}], location: { formatted_address: "Asakusa, Tokyo" } },
                { fsq_id: "mockp3", name: "Tsukiji Outer Market", geocodes: { main: { latitude: 35.6663, longitude: 139.7712 } }, categories: [{name: "Dining"}], location: { formatted_address: "Chuo City, Tokyo" } }
            ]
        };
        return res.status(200).json(mockPlaces);
    }
};
