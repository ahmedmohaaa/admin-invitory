import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export const useUser = (userId) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchUser = async () => {
    if (!userId) return;
    
    try {
      setLoading(true);
      const response = await api.get(`/users/${userId}/`);
      setUser(response.data);
      setError(null);
    } catch (err) {
      console.error('Fetch user error:', err);
      setError(err.message);
      toast.error('فشل في جلب بيانات المستخدم');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [userId]);

  return { user, loading, error, refetch: fetchUser };
};