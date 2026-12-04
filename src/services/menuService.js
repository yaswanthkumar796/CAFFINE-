import apiClient from './apiClient';

export async function fetchMenu({ category = 'All', search = '' } = {}) {
  const params = {};
  if (category && category !== 'All') {
    params.category = category;
  }
  if (search && search.trim().length > 0) {
    params.search = search.trim();
  }
  const { data } = await apiClient.get('/menu', { params });
  return data;
}

export async function fetchRandomDrink() {
  const { data } = await apiClient.get('/menu/random');
  return data;
}
