import axios from 'axios';

export const api = axios.create({ baseURL: 'http://localhost:5000/api' });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
export const money = (value = 0) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
export const dateRange = (start?: string, end?: string) => {
  if (!start) return 'Dates to be decided';
  const format = (date: string) => new Date(date).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' });
  return `${format(start)}${end ? ` - ${format(end)}` : ''}`;
};
export const initials = (name?: string) => (name || 'Traveller').trim().split(/\s+/).map(word => word[0]).slice(0, 2).join('').toUpperCase();
export const getUser = () => JSON.parse(localStorage.getItem('user') || '{}') as { username?: string; firstName?: string; email?: string };
export const logout = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); };
