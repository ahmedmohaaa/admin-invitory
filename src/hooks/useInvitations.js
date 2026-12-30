// src/hooks/useInvitations.js
import { useState, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export const useInvitations = () => {
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({
    count: 0, current_page: 1, total_pages: 1, next: null, previous: null
  });

  const fetchInvitations = useCallback(async (page = 1, filters = {}) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ 
        page: page.toString(), 
        page_size: '15',
        ...filters 
      });
      const response = await api.get(`/invitations/?${params.toString()}`);
      
      setInvitations(response.data.results || []);
      setPagination({
        count: response.data.count || 0,
        current_page: response.data.current_page || 1,
        total_pages: response.data.total_pages || 1,
        next: response.data.next,
        previous: response.data.previous,
      });
    } catch (error) {
      console.error('Fetch invitations error:', error);
      toast.error('فشل في جلب الدعوات');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const response = await api.get('/invitations/stats/');
      setStats(response.data);
    } catch (error) {
      console.error('Fetch invitation stats error:', error);
    }
  }, []);

  const publishInvitation = async (id) => {
    try {
      await api.post(`/invitations/${id}/publish/`);
      toast.success('تم نشر الدعوة بنجاح');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.error || 'فشل في نشر الدعوة');
      return false;
    }
  };

  const unpublishInvitation = async (id) => {
    try {
      await api.post(`/invitations/${id}/unpublish/`);
      toast.success('تم إلغاء نشر الدعوة');
      return true;
    } catch (error) {
      toast.error('فشل في إلغاء النشر');
      return false;
    }
  };

  const deleteInvitation = async (id) => {
    try {
      await api.delete(`/invitations/${id}/`);
      toast.success('تم حذف الدعوة');
      return true;
    } catch (error) {
      toast.error('فشل في حذف الدعوة');
      return false;
    }
  };

  const updateInvitation = async (id, data) => {
    try {
      await api.patch(`/invitations/${id}/`, data);
      toast.success('تم تحديث الدعوة بنجاح');
      return true;
    } catch (error) {
      const errors = error.response?.data;
      if (errors && typeof errors === 'object') {
        Object.values(errors).flat().forEach(msg => toast.error(msg));
      } else {
        toast.error('فشل في تحديث الدعوة');
      }
      return false;
    }
  };

  return {
    invitations, loading, stats, pagination,
    fetchInvitations, fetchStats, publishInvitation,
    unpublishInvitation, deleteInvitation, updateInvitation
  };
};