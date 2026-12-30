import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export const useDashboard = () => {
  const [stats, setStats] = useState({
    total_users: 0,
    new_users_today: 0,
    total_invitations: 0,
    invitations_today: 0,
    total_revenue: 0,
    active_templates_count: 0,
    revenue_chart: [],
    top_templates: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await api.get('/dashboard/stats/');
      setStats(response.data);
      setError(null);
    } catch (err) {
      console.error('Dashboard stats error:', err);
      setError(err.message);
      toast.error('فشل في جلب إحصائيات لوحة التحكم');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    
    // تحديث تلقائي كل 5 دقائق
    const interval = setInterval(fetchStats, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return { stats, loading, error, refetch: fetchStats };
};