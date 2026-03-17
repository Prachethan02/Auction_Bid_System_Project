import api from './axios';

export async function fetchAuctions(search = '', sortBy = 'endTime', order = 'asc') {
  const params = {};
  if (search) params.search = search;
  if (sortBy) params.sortBy = sortBy;
  if (order) params.order = order;
  
  const response = await api.get('/auctions', { params });
  return response.data;
}

export async function fetchAuctionById(id) {
  const response = await api.get(`/auctions/${id}`);
  return response.data;
}

export async function createAuction(auction) {
  const response = await api.post('/auctions', auction);
  return response.data;
}
