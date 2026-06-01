import axios from 'axios';
import { supabase } from '../auth/supabase.js';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1';

const client = axios.create({ baseURL });

// Attach the Supabase JWT to every request so the Express API can verify it.
client.interceptors.request.use(async (config) => {
  if (supabase) {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session?.access_token) {
      config.headers.Authorization = `Bearer ${session.access_token}`;
    }
  }
  return config;
});

export default client;
