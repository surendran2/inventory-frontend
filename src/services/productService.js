import api from '../api/axios';

export const productService = {
  getProducts: async (search = '') => {
    const params = search ? { search } : {};
    const response = await api.get('/products', { params });
    // Laravel paginated resource returns items in data.data
    return response.data.data ?? response.data;
  },
  
  getProduct: async (id) => {
    const response = await api.get(`/products/${id}`);
    return response.data.data ?? response.data;
  },
  
  createProduct: async (data) => {
    const response = await api.post('/products', data);
    return response.data.data ?? response.data;
  },
  
  updateProduct: async (id, data) => {
    const response = await api.put(`/products/${id}`, data);
    return response.data.data ?? response.data;
  },
  
  deleteProduct: async (id) => {
    const response = await api.delete(`/products/${id}`);
    return response.data;
  }
};
