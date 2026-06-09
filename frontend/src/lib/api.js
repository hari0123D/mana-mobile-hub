import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

const TOKEN_KEY = "mana_admin_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export const authHeaders = () => {
    const t = getToken();
    return t ? { Authorization: `Bearer ${t}` } : {};
};

export const api = {
    // Products
    listProducts: (params = {}) => axios.get(`${API}/products`, { params }).then(r => r.data),
    createProduct: (body) => axios.post(`${API}/products`, body, { headers: authHeaders() }).then(r => r.data),
    bulkCreateProducts: (products) => axios.post(`${API}/products/bulk`, { products }, { headers: authHeaders() }).then(r => r.data),
    updateProduct: (id, body) => axios.put(`${API}/products/${id}`, body, { headers: authHeaders() }).then(r => r.data),
    deleteProduct: (id) => axios.delete(`${API}/products/${id}`, { headers: authHeaders() }).then(r => r.data),
    // Offers
    listOffers: () => axios.get(`${API}/offers`).then(r => r.data),
    createOffer: (body) => axios.post(`${API}/offers`, body, { headers: authHeaders() }).then(r => r.data),
    updateOffer: (id, body) => axios.put(`${API}/offers/${id}`, body, { headers: authHeaders() }).then(r => r.data),
    deleteOffer: (id) => axios.delete(`${API}/offers/${id}`, { headers: authHeaders() }).then(r => r.data),
    // Reviews
    listReviews: () => axios.get(`${API}/reviews`).then(r => r.data),
    createReview: (body) => axios.post(`${API}/reviews`, body).then(r => r.data),
    deleteReview: (id) => axios.delete(`${API}/reviews/${id}`, { headers: authHeaders() }).then(r => r.data),
    // Gallery
    listGallery: () => axios.get(`${API}/gallery`).then(r => r.data),
    addGallery: (body) => axios.post(`${API}/gallery`, body, { headers: authHeaders() }).then(r => r.data),
    updateGallery: (id, body) => axios.put(`${API}/gallery/${id}`, body, { headers: authHeaders() }).then(r => r.data),
    deleteGallery: (id) => axios.delete(`${API}/gallery/${id}`, { headers: authHeaders() }).then(r => r.data),
    // Admin
    login: (username, password) => axios.post(`${API}/admin/login`, { username, password }).then(r => r.data),
    verify: () => axios.get(`${API}/admin/verify`, { headers: authHeaders() }).then(r => r.data),
    changePassword: (current_password, new_password) => axios.post(`${API}/admin/change-password`, { current_password, new_password }, { headers: authHeaders() }).then(r => r.data),
};
