// src/hooks/useGuest.js
import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export const useGuest = (guestId) => {
  const [guest, setGuest] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchGuest = async () => {
    if (!guestId) return;
    try {
      setLoading(true);
      const response = await api.get(`/guests/${guestId}/`);
      setGuest(response.data);
    } catch (error) {
      toast.error('فشل في جلب تفاصيل المدعو');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuest();
  }, [guestId]);

  return { guest, loading, refetch: fetchGuest };
};