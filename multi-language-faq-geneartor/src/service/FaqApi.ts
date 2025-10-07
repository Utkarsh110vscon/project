import axios from 'axios';
// import type { FAQ } from '../types/faq';

const API_BASE_URL = import.meta.env.VITE_FAQ_API_URL;

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getFAQs = async (selectedLanguage: string, userId:Number) => {
  try {
    console.log(selectedLanguage);
    const response = await api.get(`/api/GET/faqs?lang=${selectedLanguage}&userId=${userId}`);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.message || 'Failed to fetch FAQs');
    }
    throw error;
  }
};

export const createFAQ = async (faq: any, id:any) => {
  try {
    const response = await api.post(`/api/POST/faqs?userId=${id}`, faq);
    console.log(response.data)
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.message || 'Failed to create FAQ');
    }
    throw error;
  }
};

export const deleteFAQ = async (id:string, userID:any) => {
  try{
    await api.delete(`/api/DELETE/faqs/${id}?userId=${userID}`);
    return;
  }catch(error) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.message || 'Failed to delete FAQ');
    }
    throw error;
  }
}
