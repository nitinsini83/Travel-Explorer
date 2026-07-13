import axios from 'axios';
import { toast } from 'sonner';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

api.interceptors.response.use(
    (res) => res,
    (err) => {
        if (!err.response && (err.code === 'ERR_NETWORK' || err.message === 'Network Error')) {
            toast.error('Cannot reach the server. Check your connection and API URL.');
        }
        return Promise.reject(err);
    }
);

export const authAPI = {
    login: (credentials) => api.post('/auth/login', credentials),
    googleLogin: (credential) => api.post('/auth/google', { credential }),
    register: (userData) => api.post('/auth/register', userData),
    getProfile: () => api.get('/auth/profile'),
    updateProfile: (formData) => api.put('/auth/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    getUser: (id) => api.get(`/auth/user/${id}`),
    followUser: (id) => api.post(`/auth/user/${id}/follow`),
};

export const contentAPI = {
    getFeed: (search = '') => api.get(`/content/feed${search ? `?search=${encodeURIComponent(search)}` : ''}`),
    getUserPosts: (userId) => api.get(`/content/feed?userId=${userId}`),
    getExploreHighlights: (search = '') =>
        api.get(`/content/explore/highlights${search ? `?search=${encodeURIComponent(search)}` : ''}`),
    getExploreFeed: (params = {}) => {
        const q = new URLSearchParams();
        if (params.search) q.set('search', params.search);
        if (params.sort) q.set('sort', params.sort);
        if (params.page) q.set('page', String(params.page));
        if (params.limit) q.set('limit', String(params.limit));
        const qs = q.toString();
        return api.get(`/content/explore/feed${qs ? `?${qs}` : ''}`);
    },
    getPost: (id) => api.get(`/content/${encodeURIComponent(id)}`),
    uploadContent: (data) => api.post('/content/upload', data),
    likePost: (id) => api.post(`/content/${id}/like`),
    commentPost: (id, text) => api.post(`/content/${id}/comment`, { text }),
    recordView: (id) => api.post(`/content/${encodeURIComponent(id)}/view`),
    savePost: (id) => api.post(`/content/${encodeURIComponent(id)}/save`),
    getAnalytics: () => api.get('/content/analytics'),
    getMyPosts: () => api.get('/content/my-posts'),
    getSavedPosts: () => api.get('/content/feed?saved=true'),
    updatePost: (id, data) => api.put(`/content/${encodeURIComponent(id)}`, data),
    deletePost: (id) => api.delete(`/content/${encodeURIComponent(id)}`),
};

export const travelAPI = {
    getRecommendations: (interest) => api.get(`/travel/recommendations?interest=${interest || ''}`),
    chatWithAI: (message) => api.post('/travel/chat', { message }),
    translate: (data) => api.post('/travel/translate', data),
    getPlaces: (query, near) => api.get(`/travel/places?query=${query || ''}&near=${near || ''}`),
};

export const bookingAPI = {
    searchHotels: (city) => api.get(`/booking/search-hotels?city=${encodeURIComponent(city)}`),
    searchRestaurants: (city) => api.get(`/booking/search-restaurants?city=${encodeURIComponent(city)}`),
    searchAttractions: (city) => api.get(`/booking/search-attractions?city=${encodeURIComponent(city)}`),
    getHotelDetails: (id) => api.get(`/booking/hotel/${id}`),
    getHotelPhotos: (id) => api.get(`/booking/hotel/${id}/photos`),
    createBooking: (data) => api.post('/booking/create', data),
    getUserBookings: () => api.get('/booking/user'),
    deleteBooking: (id) => api.delete(`/booking/${id}`)
};

export const paymentAPI = {
    createOrder: (data) => api.post('/payment/create-order', data),
    verify: (data) => api.post('/payment/verify', data),
};

export const placeAPI = {
    autocomplete: (q) => api.get(`/places/autocomplete?q=${encodeURIComponent(q)}`),
    geocode: (q) => api.get(`/places/geocode?q=${encodeURIComponent(q)}`),
    searchNearby: (lat, lng, radius = 5000) => api.get(`/places/search?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}&radius=${encodeURIComponent(radius)}`),
    getGooglePlaceDetails: (id) => api.get(`/places/details?id=${encodeURIComponent(id)}`),
    getPhotoUrl: (ref, maxwidth = 1200) => `${API_BASE_URL}/places/photo?ref=${encodeURIComponent(ref)}&maxwidth=${maxwidth}`,
    getPlaces: () => api.get('/places'),
    getPlaceByName: (name) => api.get(`/places/by-name?name=${encodeURIComponent(name)}`),
    getPlaceDetails: (id) => api.get(`/places/${id}`)
};

export default api;
