import { useState, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export const usePackages = () => {
  const [packages, setPackages] = useState([]);
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({
    count: 0, current_page: 1, total_pages: 1, next: null, previous: null
  });

  const fetchPackages = useCallback(async (page = 1, filters = {}) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ 
        page: page.toString(), 
        page_size: '15',
        ...filters 
      });
      const response = await api.get(`/packages/?${params.toString()}`);
      
      setPackages(response.data.results || []);
      setPagination({
        count: response.data.count || 0,
        current_page: response.data.current_page || 1,
        total_pages: response.data.total_pages || 1,
        next: response.data.next,
        previous: response.data.previous,
      });
    } catch (error) {
      console.error('Fetch packages error:', error);
      toast.error('فشل في جلب الباقات');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchFeatures = useCallback(async () => {
    try {
      const response = await api.get('/features/active/');
      setFeatures(response.data || []);
    } catch (error) {
      console.error('Fetch features error:', error);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const response = await api.get('/packages/stats/');
      setStats(response.data);
    } catch (error) {
      console.error('Fetch package stats error:', error);
    }
  }, []);

  const createPackage = async (data) => {
    try {
      await api.post('/packages/', data);
      toast.success('تم إضافة الباقة بنجاح');
      return true;
    } catch (error) {
      const errors = error.response?.data;
      if (errors && typeof errors === 'object') {
        Object.values(errors).flat().forEach(msg => toast.error(msg));
      } else {
        toast.error('فشل في إضافة الباقة');
      }
      return false;
    }
  };

  const updatePackage = async (id, data) => {
    try {
      await api.patch(`/packages/${id}/`, data);
      toast.success('تم تحديث الباقة بنجاح');
      return true;
    } catch (error) {
      const errors = error.response?.data;
      if (errors && typeof errors === 'object') {
        Object.values(errors).flat().forEach(msg => toast.error(msg));
      } else {
        toast.error('فشل في تحديث الباقة');
      }
      return false;
    }
  };

  const deletePackage = async (id) => {
    try {
      await api.delete(`/packages/${id}/`);
      toast.success('تم حذف الباقة');
      return true;
    } catch (error) {
      toast.error('فشل في حذف الباقة');
      return false;
    }
  };

  const toggleActive = async (id) => {
    try {
      const response = await api.post(`/packages/${id}/toggle_active/`);
      toast.success(response.data.message);
      return true;
    } catch (error) {
      toast.error('فشل في تغيير حالة الباقة');
      return false;
    }
  };

  const toggleFeatured = async (id) => {
    try {
      const response = await api.post(`/packages/${id}/toggle_featured/`);
      toast.success(response.data.message);
      return true;
    } catch (error) {
      toast.error('فشل في تغيير حالة الباقة المميزة');
      return false;
    }
  };

  return {
    packages, features, loading, stats, pagination,
    fetchPackages, fetchFeatures, fetchStats,
    createPackage, updatePackage, deletePackage,
    toggleActive, toggleFeatured
  };
};