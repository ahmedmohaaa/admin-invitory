import { useState, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export const useSupportTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({
    count: 0, current_page: 1, total_pages: 1, next: null, previous: null
  });

  const fetchTickets = useCallback(async (page = 1, filters = {}) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ page: page.toString(), page_size: '15', ...filters });
      const res = await api.get(`/support-tickets/?${params}`);
      setTickets(res.data.results || []);
      setPagination({
        count: res.data.count || 0,
        current_page: res.data.current_page || 1,
        total_pages: res.data.total_pages || 1,
        next: res.data.next,
        previous: res.data.previous,
      });
    } catch (e) { toast.error('فشل في جلب التذاكر'); }
    finally { setLoading(false); }
  }, []);

  const fetchMyTickets = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const res = await api.get(`/support-tickets/my-tickets/?page=${page}&page_size=15`);
      setTickets(res.data.results || []);
      setPagination({
        count: res.data.count || 0,
        current_page: res.data.current_page || 1,
        total_pages: res.data.total_pages || 1,
        next: res.data.next,
        previous: res.data.previous,
      });
    } catch (e) { toast.error('فشل في جلب تذاكري'); }
    finally { setLoading(false); }
  }, []);

  const fetchStats = useCallback(async () => {
    try { const r = await api.get('/support-tickets/stats/'); setStats(r.data); } catch {}
  }, []);

  const createTicket = async (data) => {
    try {
      await api.post('/support-tickets/', data);
      toast.success('تم إرسال التذكرة بنجاح');
      return true;
    } catch (e) {
      const err = e.response?.data;
      if (err && typeof err === 'object') Object.values(err).flat().forEach(m => toast.error(m));
      else toast.error('فشل في إرسال التذكرة');
      return false;
    }
  };

  const replyTicket = async (id, reply, status = 'REPLIED') => {
    try {
      await api.post(`/support-tickets/${id}/reply/`, { reply, status });
      toast.success('تم إرسال الرد');
      return true;
    } catch (e) { toast.error('فشل في إرسال الرد'); return false; }
  };

  const closeTicket = async (id) => {
    try {
      await api.post(`/support-tickets/${id}/close/`);
      toast.success('تم إغلاق التذكرة');
      return true;
    } catch (e) { toast.error('فشل في إغلاق التذكرة'); return false; }
  };

  return {
    tickets, loading, stats, pagination,
    fetchTickets, fetchMyTickets, fetchStats,
    createTicket, replyTicket, closeTicket
  };
};