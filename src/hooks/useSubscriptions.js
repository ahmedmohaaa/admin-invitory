import { useState, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export const useSubscriptions = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({
    count: 0, current_page: 1, total_pages: 1, next: null, previous: null
  });

  const fetchSubscriptions = useCallback(async (page = 1, filters = {}) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ 
        page: page.toString(), 
        page_size: '15',
        ...filters 
      });
      const response = await api.get(`/subscriptions/?${params.toString()}`);
      
      setSubscriptions(response.data.results || []);
      setPagination({
        count: response.data.count || 0,
        current_page: response.data.current_page || 1,
        total_pages: response.data.total_pages || 1,
        next: response.data.next,
        previous: response.data.previous,
      });
    } catch (error) {
      console.error('Fetch subscriptions error:', error);
      toast.error('فشل في جلب الاشتراكات');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const response = await api.get('/subscriptions/stats/');
      setStats(response.data);
    } catch (error) {
      console.error('Fetch subscription stats error:', error);
    }
  }, []);

  const cancelSubscription = async (id) => {
    try {
      await api.post(`/subscriptions/${id}/cancel/`);
      toast.success('تم إلغاء الاشتراك');
      return true;
    } catch (error) {
      toast.error('فشل في إلغاء الاشتراك');
      return false;
    }
  };

  const extendSubscription = async (id, days) => {
    try {
      const response = await api.post(`/subscriptions/${id}/extend/`, { days });
      toast.success(response.data.message);
      return true;
    } catch (error) {
      toast.error('فشل في تمديد الاشتراك');
      return false;
    }
  };

  return {
    subscriptions, loading, stats, pagination,
    fetchSubscriptions, fetchStats, cancelSubscription, extendSubscription
  };
};