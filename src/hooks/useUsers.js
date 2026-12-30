import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export const useUsers = (initialFilters = {}) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    count: 0,
    next: null,
    previous: null,
    current_page: 1,
    total_pages: 1,
  });
  const [filters, setFilters] = useState(initialFilters);

  const fetchUsers = useCallback(async (page = 1, customFilters = filters) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        ...customFilters,
      });

      const response = await api.get(`/users/?${params.toString()}`);
      setUsers(response.data.results || []);
      setPagination({
        count: response.data.count || 0,
        next: response.data.next,
        previous: response.data.previous,
        current_page: response.data.current_page || 1,
        total_pages: response.data.total_pages || 1,
      });
    } catch (error) {
      console.error('Fetch users error:', error);
      toast.error('فشل في جلب قائمة المستخدمين');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const deleteUser = async (userId) => {
    try {
      await api.delete(`/users/${userId}/`);
      toast.success('تم حذف المستخدم بنجاح');
      fetchUsers(pagination.current_page);
      return true;
    } catch (error) {
      toast.error('فشل في حذف المستخدم');
      return false;
    }
  };

  const toggleUserStatus = async (userId) => {
    try {
      const response = await api.post(`/users/${userId}/toggle_active/`);
      toast.success(response.data.message);
      fetchUsers(pagination.current_page);
      return true;
    } catch (error) {
      toast.error('فشل في تغيير حالة المستخدم');
      return false;
    }
  };

  const updateFilters = (newFilters) => {
    setFilters(newFilters);
    fetchUsers(1, newFilters);
  };

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return {
    users,
    loading,
    pagination,
    filters,
    fetchUsers,
    deleteUser,
    toggleUserStatus,
    updateFilters,
  };
};