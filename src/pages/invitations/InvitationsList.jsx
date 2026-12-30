// src/pages/invitations/InvitationsList.jsx
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Mail, Search, Filter, Eye, Edit, Trash2, 
  MoreVertical, Plus, Calendar, Users, 
  CheckCircle, Clock, XCircle, TrendingUp
} from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { useInvitations } from '../../hooks/useInvitations';

const InvitationsList = () => {
  const navigate = useNavigate();
  const { 
    invitations, loading, stats, pagination,
    fetchInvitations, fetchStats, publishInvitation, 
    unpublishInvitation, deleteInvitation
  } = useInvitations();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [openMenuId, setOpenMenuId] = useState(null);

  useEffect(() => {
    fetchInvitations();
    fetchStats();
  }, []);

  const handleSearch = () => {
    fetchInvitations(1, {
      search: searchTerm,
      status: statusFilter,
      category: categoryFilter,
      event_date_after: dateFrom,
      event_date_before: dateTo,
    });
  };

  const handleReset = () => {
    setSearchTerm('');
    setStatusFilter('');
    setCategoryFilter('');
    setDateFrom('');
    setDateTo('');
    fetchInvitations(1);
  };

  const handleDelete = async (id, title) => {
    if (window.confirm(`هل أنت متأكد من حذف الدعوة "${title}"؟`)) {
      const success = await deleteInvitation(id);
      if (success) {
        fetchInvitations(pagination.current_page);
        fetchStats();
      }
    }
  };

  const handlePublish = async (id, currentStatus) => {
    const success = currentStatus === 'ACTIVE' 
      ? await unpublishInvitation(id)
      : await publishInvitation(id);
    if (success) {
      fetchInvitations(pagination.current_page);
      fetchStats();
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      'ACTIVE': { label: '🟢 منشورة', color: 'bg-green-100 text-green-700' },
      'DRAFT': { label: '🟡 مسودة', color: 'bg-yellow-100 text-yellow-700' },
      'EXPIRED': { label: '⚫ منتهية', color: 'bg-gray-100 text-gray-700' },
      'DELETED': { label: '🔴 محذوفة', color: 'bg-red-100 text-red-700' },
    };
    return badges[status] || badges['DRAFT'];
  };

  const statCards = stats ? [
    { label: 'إجمالي الدعوات', value: stats.total, icon: Mail, color: 'from-blue-500 to-blue-600' },
    { label: 'منشورة', value: stats.active, icon: CheckCircle, color: 'from-green-500 to-emerald-600' },
    { label: 'مسودة', value: stats.total - stats.active - stats.expired - stats.deleted, icon: Clock, color: 'from-yellow-500 to-amber-600' },
    { label: 'منتهية', value: stats.expired, icon: XCircle, color: 'from-gray-500 to-gray-600' },
  ] : [];

  return (
    <Layout title="إدارة الدعوات">
      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {statCards.map((stat, i) => (
            <div key={i} className={`bg-gradient-to-br ${stat.color} p-6 rounded-xl shadow-lg text-white`}>
              <div className="flex items-center justify-between mb-2">
                <stat.icon size={24} className="opacity-80" />
                <TrendingUp size={16} className="opacity-60" />
              </div>
              <p className="text-3xl font-bold">{stat.value || 0}</p>
              <p className="text-sm opacity-90 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Search & Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
          <div className="relative md:col-span-2">
            <Search className="absolute right-3 top-3 text-gray-400" size={18} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="🔍 بحث بالعنوان، الموقع، أو اسم المستخدم..."
              className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="">كل الحالات</option>
            <option value="ACTIVE">🟢 منشورة</option>
            <option value="DRAFT">🟡 مسودة</option>
            <option value="EXPIRED">⚫ منتهية</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="">كل المناسبات</option>
            <option value="WEDDING">💒 أعراس</option>
            <option value="ENGAGEMENT">💍 خطوبة</option>
            <option value="BIRTHDAY">🎂 أعياد ميلاد</option>
            <option value="OTHER">🎉 أخرى</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-4 border-t border-gray-100">
          <div>
            <label className="block text-xs text-gray-500 mb-1">من تاريخ</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">إلى تاريخ</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex gap-2 md:col-span-2">
            <button
              onClick={handleSearch}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              <Filter size={18} />
              تطبيق الفلاتر
            </button>
            <button
              onClick={handleReset}
              className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              إعادة تعيين
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
          <p className="text-sm text-gray-600">
            إجمالي الدعوات: <span className="font-bold">{pagination.count}</span>
          </p>
          <button
            onClick={() => navigate('/invitations/add')}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-lg"
          >
            <Plus size={18} />
            إضافة دعوة
          </button>
        </div>
      </div>

      {/* Invitations Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-12 flex items-center justify-center">
            <div className="flex gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
            </div>
          </div>
        ) : invitations.length === 0 ? (
          <div className="p-12 text-center">
            <Mail className="mx-auto text-gray-300 mb-4" size={64} />
            <p className="text-gray-500">لا توجد دعوات</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">الدعوة</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">صاحب الدعوة</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">التاريخ</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">الحالة</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">المدعوين</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {invitations.map((invitation) => {
                    const badge = getStatusBadge(invitation.status);
                    return (
                      <tr key={invitation.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white font-bold">
                              {invitation.title?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-800">{invitation.title}</p>
                              <p className="text-xs text-gray-500">
                                {invitation.template_name || 'بدون قالب'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <Link 
                            to={`/users/${invitation.owner_id || ''}`}
                            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                          >
                            {invitation.owner_name}
                          </Link>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Calendar size={14} />
                            {new Date(invitation.event_date).toLocaleDateString('ar-SA')}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 text-xs font-semibold rounded-full ${badge.color}`}>
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-sm">
                            <Users size={14} className="text-gray-400" />
                            <span className="font-semibold text-gray-800">
                              {invitation.guests_count || 0}
                            </span>
                            {invitation.accepted_count > 0 && (
                              <span className="text-xs text-green-600">
                                ({invitation.accepted_count} مؤكد)
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="relative">
                            <button
                              onClick={() => setOpenMenuId(openMenuId === invitation.id ? null : invitation.id)}
                              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                              <MoreVertical size={18} className="text-gray-600" />
                            </button>
                            
                            {openMenuId === invitation.id && (
                              <>
                                <div className="fixed inset-0 z-10" onClick={() => setOpenMenuId(null)}></div>
                                <div className="absolute left-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-100 z-20 py-1">
                                  <button
                                    onClick={() => {
                                      navigate(`/invitations/${invitation.id}`);
                                      setOpenMenuId(null);
                                    }}
                                    className="w-full px-4 py-2 text-right hover:bg-gray-50 flex items-center gap-2 text-sm"
                                  >
                                    <Eye size={16} className="text-blue-600" />
                                    <span>عرض التفاصيل</span>
                                  </button>
                                  <button
                                    onClick={() => {
                                      navigate(`/invitations/${invitation.id}/edit`);
                                      setOpenMenuId(null);
                                    }}
                                    className="w-full px-4 py-2 text-right hover:bg-gray-50 flex items-center gap-2 text-sm"
                                  >
                                    <Edit size={16} className="text-green-600" />
                                    <span>تعديل الدعوة</span>
                                  </button>
                                  <button
                                    onClick={() => {
                                      navigate(`/invitations/${invitation.id}/guests`);
                                      setOpenMenuId(null);
                                    }}
                                    className="w-full px-4 py-2 text-right hover:bg-gray-50 flex items-center gap-2 text-sm"
                                  >
                                    <Users size={16} className="text-purple-600" />
                                    <span>إدارة المدعوين</span>
                                  </button>
                                  <button
                                    onClick={() => {
                                      handlePublish(invitation.id, invitation.status);
                                      setOpenMenuId(null);
                                    }}
                                    className="w-full px-4 py-2 text-right hover:bg-gray-50 flex items-center gap-2 text-sm"
                                  >
                                    {invitation.status === 'ACTIVE' ? (
                                      <>
                                        <XCircle size={16} className="text-orange-600" />
                                        <span>إلغاء النشر</span>
                                      </>
                                    ) : (
                                      <>
                                        <CheckCircle size={16} className="text-green-600" />
                                        <span>نشر الدعوة</span>
                                      </>
                                    )}
                                  </button>
                                  <div className="border-t border-gray-100 my-1"></div>
                                  <button
                                    onClick={() => {
                                      handleDelete(invitation.id, invitation.title);
                                      setOpenMenuId(null);
                                    }}
                                    className="w-full px-4 py-2 text-right hover:bg-red-50 flex items-center gap-2 text-sm text-red-600"
                                  >
                                    <Trash2 size={16} />
                                    <span>حذف الدعوة</span>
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
                <p className="text-sm text-gray-600">
                  صفحة {pagination.current_page} من {pagination.total_pages}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => fetchInvitations(pagination.current_page - 1)}
                    disabled={!pagination.previous}
                    className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                  >
                    السابق
                  </button>
                  <button
                    onClick={() => fetchInvitations(pagination.current_page + 1)}
                    disabled={!pagination.next}
                    className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                  >
                    التالي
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

export default InvitationsList;