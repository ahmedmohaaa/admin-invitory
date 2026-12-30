// src/hooks/useGuests.js
import { useState, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export const useGuests = () => {
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    count: 0, current_page: 1, total_pages: 1, next: null, previous: null
  });
  const [stats, setStats] = useState({
    total: 0, accepted: 0, rejected: 0, pending: 0, maybe: 0
  });

  const fetchGuests = useCallback(async (page = 1, filters = {}) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ page: page.toString(), ...filters });
      const response = await api.get(`/guests/?${params.toString()}`);
      
      setGuests(response.data.results || []);
      setPagination({
        count: response.data.count || 0,
        current_page: response.data.current_page || 1,
        total_pages: response.data.total_pages || 1,
        next: response.data.next,
        previous: response.data.previous,
      });
    } catch (error) {
      console.error('Fetch guests error:', error);
      toast.error('فشل في جلب المدعوين');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const response = await api.get('/guests/stats/');
      setStats(response.data);
    } catch (error) {
      console.error('Fetch stats error:', error);
    }
  }, []);

  const createGuest = async (data) => {
    try {
      await api.post('/guests/', data);
      toast.success('تمت إضافة المدعو بنجاح');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.detail || 'فشل في إضافة المدعو');
      return false;
    }
  };

  const updateGuest = async (id, data) => {
    try {
      await api.patch(`/guests/${id}/`, data);
      toast.success('تم تحديث المدعو بنجاح');
      return true;
    } catch (error) {
      toast.error('فشل في تحديث المدعو');
      return false;
    }
  };

  const deleteGuest = async (id) => {
    try {
      await api.delete(`/guests/${id}/`);
      toast.success('تم حذف المدعو');
      return true;
    } catch (error) {
      toast.error('فشل في حذف المدعو');
      return false;
    }
  };

  const exportCSV = async (filters = {}) => {
    try {
      const params = new URLSearchParams(filters);
      const response = await api.get(`/guests/export_csv/?${params.toString()}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `guests_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('تم التصدير بنجاح');
    } catch (error) {
      toast.error('فشل في التصدير');
    }
  };

  const sendReminder = async (invitationIds, statusFilter = 'PENDING') => {
    try {
      const response = await api.post('/guests/bulk-send-reminder/', {
        invitation_ids: invitationIds,
        status: statusFilter
      });
      toast.success(response.data.message);
      return true;
    } catch (error) {
      toast.error('فشل في إرسال التذكير');
      return false;
    }
  };

  return {
    guests, loading, pagination, stats,
    fetchGuests, fetchStats, createGuest, 
    updateGuest, deleteGuest, exportCSV, sendReminder
  };
};