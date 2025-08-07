import axiosRoot from 'axios';
import { JWT_TOKEN_KEY } from '../contexts/Auth.context';


const baseUrl = import.meta.env.VITE_API_URL;

export const axios = axiosRoot.create({
  baseURL: baseUrl,
});

axios.interceptors.request.use((config) => {
  const token = localStorage.getItem(JWT_TOKEN_KEY);

  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }

  return config;
});

export async function getAll(url) {
  const { data } = await axios.get(url); 

  return data.items;
}

export const deleteById = async (url, { arg: id }) => {
  await axios.delete(`${url}/${id}`);
};

export const deleteSelf = async (url) => {
  await axios.delete(`${url}`);
};

export async function save(url, { arg: { id, ...data } }) {
  await axios({
    method: id ? 'PUT' : 'POST',
    url: `${url}/${id ?? ''}`,
    data,
  });
}

export const getById = async (url) => {
  const { data } = await axios.get(`${url}`);
  return data;
};

export const post = async (url, { arg }) => {
  console.log(arg);
  console.log(url);
  
  
  const { data } = await axios.post(`${url}`, arg);

  return data;
};



