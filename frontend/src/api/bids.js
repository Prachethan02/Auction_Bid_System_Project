import api from './axios';

export async function placeBid(auctionId, amount) {
  const response = await api.post('/bids', { auctionId, amount });
  return response.data;
}

export async function fetchBids(auctionId) {
  const response = await api.get(`/bids/${auctionId}`);
  return response.data;
}
