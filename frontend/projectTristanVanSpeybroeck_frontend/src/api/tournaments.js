import axios from 'axios'; 

const baseUrl = 'http://localhost:9000/api/tournaments';

export const getAll = async () => {
  const {data} = await axios.get(baseUrl);
  return data.items;
};
