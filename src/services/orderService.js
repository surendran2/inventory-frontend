import api from '../api/axios';

export const orderService = {
  getOrders: async () => {
    const response = await api.get('/orders');
    return response.data.data ?? response.data;
  },
  
  getOrder: async (id) => {
    const response = await api.get(`/orders/${id}`);
    return response.data.data ?? response.data;
  },
  
  createOrder: async (data) => {
    const response = await api.post('/orders', data);
    return response.data.data ?? response.data;
  }
};
