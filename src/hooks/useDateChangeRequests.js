// src/hooks/useDateChangeRequests.js
import { useState, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export const useDateChangeRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ total: 0, pending: 0, accepted: 0, rejected: 0 });
  const [pagination, setPagination] = useState({
    count: 0, current_page: 1, total_pages: 1, next: null, previous: null
  });

  const fetchRequests = useCallback(async (page = 1, filters = {}) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ 
        page: page.toString(), 
        page_size: '15',
        ...filters 
      });
      const response = await api.get(`/date-change-requests/?${params.toString()}`);
      
      setRequests(response.data.results || []);
      setPagination({
        count: response.data.count || 0,
        current_page: response.data.current_page || 1,
        total_pages: response.data.total_pages || 1,
        next: response.data.next,
        previous: response.data.previous,
      });
    } catch (error) {
      console.error('Fetch date change requests error:', error);
      toast.error('فشل في جلب الطلبات');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const response = await api.get('/date-change-requests/stats/');
      setStats(response.data);
    } catch (error) {
      console.error('Fetch request stats error:', error);
    }
  }, []);

  const acceptRequest = async (id, notes = '') => {
    try {
      await api.post(`/date-change-requests/${id}/accept/`, { notes });
      toast.success('تم قبول الطلب وتحديث تاريخ الدعوة');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.error || 'فشل في قبول الطلب');
      return false;
    }
  };

  const rejectRequest = async (id, notes = '') => {
    try {
      await api.post(`/date-change-requests/${id}/reject/`, { notes });
      toast.success('تم رفض الطلب');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.error || 'فشل في رفض الطلب');
      return false;
    }
  };

  return {
    requests, loading, stats, pagination,
    fetchRequests, fetchStats, acceptRequest, rejectRequest
  };
};