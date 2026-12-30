import { useState, useEffect } from 'react'; // ← أضف useEffect
import { Link, useNavigate, useSearchParams } from 'react-router-dom'; // ← أضف useSearchParams
import {
  Users,
  Search,
  Filter,
  Plus,
  Eye,
  Edit,
  Trash2,
  ToggleLeft,
  ToggleRight,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Package,
  Mail
} from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { useUsers } from '../../hooks/useUsers';

const UsersList = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams(); // ← 1. استخدام useSearchParams
  
  const {
    users,
    loading,
    pagination,
    filters,
    fetchUsers,
    deleteUser,
    toggleUserStatus,
    updateFilters
  } = useUsers();

  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);

  // ← 2. قراءة معامل البحث من الرابط عند تحميل الصفحة
  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    if (urlSearch) {
      setSearchTerm(urlSearch);
      // تحديث الفلاتر بالبحث من الرابط
      updateFilters({
        ...filters,
        search: urlSearch
      });
    }
  }, [searchParams]);

  const handleSearch = (e) => {
    e.preventDefault();
    
    // ← 3. تحديث الرابط بمعامل البحث
    if (searchTerm.trim()) {
      setSearchParams({ search: searchTerm });
    } else {
      setSearchParams({}); // مسح معامل البحث إذا كان الحقل فارغ
    }
    
    // تحديث الفلاتر
    updateFilters({
      ...filters,
      search: searchTerm,
      role: roleFilter,
      is_active: statusFilter
    });
  };

  const handleDelete = async (userId, username) => {
    if (window.confirm(`هل أنت متأكد من حذف المستخدم "${username}"؟`)) {
      await deleteUser(userId);
    }
  };

  const getRoleBadge = (role) => {
    const badges = {
      'ADMIN': { label: 'مدير', color: 'bg-red-100 text-red-700' },
      'HALL_OWNER': { label: 'صاحب قاعة', color: 'bg-purple-100 text-purple-700' },
      'REGULAR_USER': { label: 'مستخدم عادي', color: 'bg-blue-100 text-blue-700' },
    };
    return badges[role] || { label: role, color: 'bg-gray-100 text-gray-700' };
  };

  return (
    <Layout title="إدارة المستخدمين">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">قائمة المستخدمين</h1>
          <p className="text-sm text-gray-500 mt-1">
            إجمالي {pagination.count} مستخدم
          </p>
        </div>
        <button
          onClick={() => navigate('/users/add')}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all shadow-lg shadow-blue-500/30"
        >
          <Plus size={20} />
          <span>إضافة مستخدم جديد</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-3 text-gray-400" size={20} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="بحث بالاسم أو البريد أو الهاتف..."
                className="w-full pr-10 pl-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Filter size={18} />
              <span>الفلاتر</span>
            </button>
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-100">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الدور
                </label>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">جميع الأدوار</option>
                  <option value="ADMIN">مدير</option>
                  <option value="HALL_OWNER">صاحب قاعة</option>
                  <option value="REGULAR_USER">مستخدم عادي</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الحالة
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">جميع الحالات</option>
                  <option value="true">نشط</option>
                  <option value="false">معطل</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  تطبيق الفلاتر
                </button>
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-12 flex items-center justify-center">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
            </div>
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="mx-auto text-gray-300 mb-4" size={64} />
            <p className="text-gray-500">لا توجد مستخدمين</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      المستخدم
                    </th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      الدور
                    </th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      الباقة
                    </th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      الإحصائيات
                    </th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      الحالة
                    </th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      الإجراءات
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.map((user) => {
                    const badge = getRoleBadge(user.role);
                    return (
                      <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                              {user.username?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-800">{user.username}</p>
                              <p className="text-sm text-gray-500">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 text-xs font-semibold rounded-full ${badge.color}`}>
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <Package size={16} className="text-gray-400" />
                            <span className="text-sm text-gray-700">
                              {user.package_name || 'لا توجد باقة'}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4 text-sm">
                            <div className="flex items-center gap-1">
                              <Mail size={14} className="text-gray-400" />
                              <span className="text-gray-600">{user.invitations_count || 0}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                            user.is_active 
                              ? 'bg-green-100 text-green-700' 
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {user.is_active ? 'نشط' : 'معطل'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="relative">
                            <button
                              onClick={() => setOpenMenuId(openMenuId === user.id ? null : user.id)}
                              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                              <MoreVertical size={18} className="text-gray-600" />
                            </button>
                            {openMenuId === user.id && (
                              <>
                                <div 
                                  className="fixed inset-0 z-10" 
                                  onClick={() => setOpenMenuId(null)}
                                ></div>
                                <div className="absolute left-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 z-20 py-1">
                                  <button
                                    onClick={() => {
                                      navigate(`/users/${user.id}`);
                                      setOpenMenuId(null);
                                    }}
                                    className="w-full px-4 py-2 text-right hover:bg-gray-50 flex items-center gap-2 text-sm"
                                  >
                                    <Eye size={16} className="text-gray-600" />
                                    <span>عرض التفاصيل</span>
                                  </button>
                                  <button
                                    onClick={() => {
                                      toggleUserStatus(user.id);
                                      setOpenMenuId(null);
                                    }}
                                    className="w-full px-4 py-2 text-right hover:bg-gray-50 flex items-center gap-2 text-sm"
                                  >
                                    {user.is_active ? (
                                      <>
                                        <ToggleRight size={16} className="text-orange-600" />
                                        <span>تعطيل الحساب</span>
                                      </>
                                    ) : (
                                      <>
                                        <ToggleLeft size={16} className="text-green-600" />
                                        <span>تفعيل الحساب</span>
                                      </>
                                    )}
                                  </button>
                                  <button
                                    onClick={() => {
                                      handleDelete(user.id, user.username);
                                      setOpenMenuId(null);
                                    }}
                                    className="w-full px-4 py-2 text-right hover:bg-gray-50 flex items-center gap-2 text-sm text-red-600"
                                  >
                                    <Trash2 size={16} />
                                    <span>حذف المستخدم</span>
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.total_pages > 1 && (
              <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  صفحة {pagination.current_page} من {pagination.total_pages}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => fetchUsers(pagination.current_page - 1)}
                    disabled={!pagination.previous}
                    className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronRight size={18} />
                  </button>
                  <button
                    onClick={() => fetchUsers(pagination.current_page + 1)}
                    disabled={!pagination.next}
                    className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft size={18} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
};

export default UsersList;