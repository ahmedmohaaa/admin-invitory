// src/hooks/useTemplates.js
import { useState, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export const useTemplates = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({
    count: 0, current_page: 1, total_pages: 1, next: null, previous: null
  });

  const fetchTemplates = useCallback(async (page = 1, filters = {}) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ 
        page: page.toString(), 
        page_size: '15',
        ...filters 
      });
      const response = await api.get(`/templates/?${params.toString()}`);
      
      setTemplates(response.data.results || []);
      setPagination({
        count: response.data.count || 0,
        current_page: response.data.current_page || 1,
        total_pages: response.data.total_pages || 1,
        next: response.data.next,
        previous: response.data.previous,
      });
    } catch (error) {
      console.error('Fetch templates error:', error);
      toast.error('فشل في جلب القوالب');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const response = await api.get('/templates/stats/');
      setStats(response.data);
    } catch (error) {
      console.error('Fetch template stats error:', error);
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const response = await api.get('/templates/categories/');
      setCategories(response.data || []);
    } catch (error) {
      console.error('Fetch categories error:', error);
    }
  }, []);

  const createTemplate = async (formData) => {
    try {
      await api.post('/templates/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('تم إضافة القالب بنجاح');
      return true;
    } catch (error) {
      const errors = error.response?.data;
      if (errors && typeof errors === 'object') {
        Object.values(errors).flat().forEach(msg => toast.error(msg));
      } else {
        toast.error('فشل في إضافة القالب');
      }
      return false;
    }
  };

  const updateTemplate = async (id, formData) => {
    try {
      await api.patch(`/templates/${id}/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('تم تحديث القالب بنجاح');
      return true;
    } catch (error) {
      const errors = error.response?.data;
      if (errors && typeof errors === 'object') {
        Object.values(errors).flat().forEach(msg => toast.error(msg));
      } else {
        toast.error('فشل في تحديث القالب');
      }
      return false;
    }
  };

  const deleteTemplate = async (id) => {
    try {
      await api.delete(`/templates/${id}/`);
      toast.success('تم حذف القالب');
      return true;
    } catch (error) {
      const errorMsg = error.response?.data?.detail || 'فشل في حذف القالب';
      toast.error(errorMsg);
      return false;
    }
  };

  const toggleActive = async (id, currentState) => {
    try {
      const response = await api.post(`/templates/${id}/toggle_active/`);
      toast.success(response.data.message);
      return true;
    } catch (error) {
      toast.error('فشل في تغيير حالة القالب');
      return false;
    }
  };

  const toggleFeatured = async (id, currentState) => {
    try {
      const response = await api.post(`/templates/${id}/toggle_featured/`);
      toast.success(response.data.message);
      return true;
    } catch (error) {
      toast.error('فشل في تغيير حالة القالب المميز');
      return false;
    }
  };

  return {
    templates, loading, stats, categories, pagination,
    fetchTemplates, fetchStats, fetchCategories,
    createTemplate, updateTemplate, deleteTemplate,
    toggleActive, toggleFeatured
  };
};