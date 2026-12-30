import { useState, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export const useAuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    count: 0, current_page: 1, total_pages: 1, next: null, previous: null
  });

  const fetchLogs = useCallback(async (page = 1, filters = {}) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ 
        page: page.toString(), 
        page_size: '50',
        ...filters 
      });
      const res = await api.get(`/audit-logs/?${params}`);
      setLogs(res.data.results || []);
      setPagination({
        count: res.data.count || 0,
        current_page: res.data.current_page || 1,
        total_pages: res.data.total_pages || 1,
        next: res.data.next,
        previous: res.data.previous,
      });
    } catch (e) {
      toast.error('فشل في جلب سجلات التدقيق');
    } finally {
      setLoading(false);
    }
  }, []);

  return { logs, loading, pagination, fetchLogs };
};