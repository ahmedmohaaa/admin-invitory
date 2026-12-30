import { useState, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export const useOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({
    count: 0, current_page: 1, total_pages: 1, next: null, previous: null
  });

  const fetchOrders = useCallback(async (page = 1, filters = {}) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ page: page.toString(), page_size: '15', ...filters });
      const res = await api.get(`/orders/?${params}`);
      setOrders(res.data.results || []);
      setPagination({
        count: res.data.count || 0,
        current_page: res.data.current_page || 1,
        total_pages: res.data.total_pages || 1,
        next: res.data.next, previous: res.data.previous,
      });
    } catch (e) { toast.error('فشل في جلب الطلبات'); }
    finally { setLoading(false); }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const res = await api.get('/orders/stats/');
      setStats(res.data);
    } catch (e) { console.error(e); }
  }, []);

  const updateStatus = async (id, status, notes = '') => {
    try {
      await api.post(`/orders/${id}/update_status/`, { status, notes });
      toast.success('تم تحديث الحالة');
      return true;
    } catch (e) { toast.error('فشل'); return false; }
  };

  const cancelOrder = async (id, reason = '') => {
    try {
      await api.post(`/orders/${id}/cancel/`, { reason });
      toast.success('تم إلغاء الطلب');
      return true;
    } catch (e) { toast.error('فشل'); return false; }
  };

  return { orders, loading, stats, pagination, fetchOrders, fetchStats, updateStatus, cancelOrder };
};

export const usePayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({ count: 0, current_page: 1, total_pages: 1, next: null, previous: null });

  const fetchPayments = useCallback(async (page = 1, filters = {}) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ page: page.toString(), page_size: '15', ...filters });
      const res = await api.get(`/payments/?${params}`);
      setPayments(res.data.results || []);
      setPagination({
        count: res.data.count || 0, current_page: res.data.current_page || 1,
        total_pages: res.data.total_pages || 1, next: res.data.next, previous: res.data.previous,
      });
    } catch (e) { toast.error('فشل'); }
    finally { setLoading(false); }
  }, []);

  const fetchStats = useCallback(async () => {
    try { const r = await api.get('/payments/stats/'); setStats(r.data); } catch {}
  }, []);

  return { payments, loading, stats, pagination, fetchPayments, fetchStats };
};

export const useRefunds = () => {
  const [refunds, setRefunds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({ count: 0, current_page: 1, total_pages: 1, next: null, previous: null });

  const fetchRefunds = useCallback(async (page = 1, filters = {}) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ page: page.toString(), page_size: '15', ...filters });
      const res = await api.get(`/refunds/?${params}`);
      setRefunds(res.data.results || []);
      setPagination({
        count: res.data.count || 0, current_page: res.data.current_page || 1,
        total_pages: res.data.total_pages || 1, next: res.data.next, previous: res.data.previous,
      });
    } catch (e) { toast.error('فشل'); }
    finally { setLoading(false); }
  }, []);

  const fetchStats = useCallback(async () => {
    try { const r = await api.get('/refunds/stats/'); setStats(r.data); } catch {}
  }, []);

  const createRefund = async (data) => {
    try { await api.post('/refunds/', data); toast.success('تم إنشاء طلب الاسترداد'); return true; }
    catch (e) {
      const err = e.response?.data;
      if (err && typeof err === 'object') Object.values(err).flat().forEach(m => toast.error(m));
      else toast.error('فشل');
      return false;
    }
  };

  const processRefund = async (id, action, data = {}) => {
    try {
      await api.post(`/refunds/${id}/${action}/`, data);
      toast.success('تمت العملية بنجاح');
      return true;
    } catch (e) {
      toast.error(e.response?.data?.error || 'فشل');
      return false;
    }
  };

  return { refunds, loading, stats, pagination, fetchRefunds, fetchStats, createRefund, processRefund };
};