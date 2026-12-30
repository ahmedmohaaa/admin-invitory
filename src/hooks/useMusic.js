import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export const useMusic = () => {
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    count: 0, total_pages: 1, current_page: 1, previous: null, next: null,
  });
  const [filters, setFilters] = useState({ search: '', is_active: '' });
  const filtersRef = useRef(filters);
  filtersRef.current = filters;

  const fetchTracks = useCallback(async (page = 1, override = null) => {
    setLoading(true);
    try {
      const f = override !== null ? override : filtersRef.current;
      const params = { page };
      if (f.search) params.search = f.search;
      if (f.is_active !== '') params.is_active = f.is_active;

      const res = await api.get('/music/', { params });
      const data = res.data;
      setTracks(data.results || data || []);
      const count = data.count ?? (Array.isArray(data) ? data.length : 0);
      setPagination({
        count,
        total_pages: data.total_pages || Math.max(1, Math.ceil(count / 10)),
        current_page: page,
        previous: data.previous || null,
        next: data.next || null,
      });
    } catch {
      toast.error('تعذر تحميل المقطوعات الموسيقية');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTracks(1); }, [fetchTracks]);

  const updateFilters = (newFilters) => {
    setFilters(newFilters);
    filtersRef.current = newFilters;
    fetchTracks(1, newFilters);
  };

  const createTrack = async (formDataObj) => {
    const res = await api.post('/music/', formDataObj, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    toast.success('تم رفع المقطوعة بنجاح');
    fetchTracks(1);
    return res.data;
  };

  const updateTrack = async (id, formDataObj) => {
    const res = await api.put(`/music/${id}/`, formDataObj, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    toast.success('تم تحديث المقطوعة');
    fetchTracks(pagination.current_page);
    return res.data;
  };

  const deleteTrack = async (id) => {
    await api.delete(`/music/${id}/`);
    toast.success('تم حذف المقطوعة');
    fetchTracks(pagination.current_page);
  };

  const toggleTrackStatus = async (id) => {
    const res = await api.post(`/music/${id}/toggle_active/`);
    toast.success(res.data.is_active ? 'تم تفعيل المقطوعة' : 'تم تعطيل المقطوعة');
    fetchTracks(pagination.current_page);
    return res.data;
  };

  return {
    tracks, loading, pagination, filters,
    fetchTracks, createTrack, updateTrack, deleteTrack, toggleTrackStatus, updateFilters,
  };
};