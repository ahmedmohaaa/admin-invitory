// src/pages/guests/GuestsList.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, Search, Filter, Download, Eye, Edit, Trash2, 
  MoreVertical, Plus, TrendingUp, CheckCircle, XCircle, Clock
} from 'lucide-react';
import Layout from '../../components/layout/Layout';
import GuestModal from '../../components/guests/GuestModal';
import { useGuests } from '../../hooks/useGuests';
import api from '../../services/api';

const GuestsList = () => {
  const { 
    guests, loading, pagination, stats,
    fetchGuests, fetchStats, createGuest, 
    updateGuest, deleteGuest, exportCSV
  } = useGuests();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [invitationFilter, setInvitationFilter] = useState('');
  const [invitations, setInvitations] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);

  useEffect(() => {
    fetchGuests();
    fetchStats();
    fetchInvitations();
  }, []);

  const fetchInvitations = async () => {
    try {
      const response = await api.get('/invitations/?page_size=100');
      setInvitations(response.data.results || []);
    } catch (error) {
      console.error('Fetch invitations error:', error);
    }
  };

  const handleSearch = () => {
    fetchGuests(1, {
      search: searchTerm,
      status: statusFilter,
      invitation: invitationFilter
    });
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`هل أنت متأكد من حذف "${name}"؟`)) {
      const success = await deleteGuest(id);
      if (success) {
        fetchGuests(pagination.current_page);
        fetchStats();
      }
    }
  };

  const handleSave = async (data, id) => {
    let success;
    if (id) {
      success = await updateGuest(id, data);
    } else {
      success = await createGuest(data);
    }
    if (success) {
      fetchGuests(pagination.current_page);
      fetchStats();
    }
    return success;
  };

  const getStatusBadge = (status, color) => {
    const colors = {
      green: 'bg-green-100 text-green-700',
      red: 'bg-red-100 text-red-700',
      yellow: 'bg-yellow-100 text-yellow-700',
      gray: 'bg-gray-100 text-gray-700',
    };
    return `${colors[color] || colors.gray} px-3 py-1 text-xs font-semibold rounded-full`;
  };

  const statCards = [
    { label: 'إجمالي المدعوين', value: stats.total, icon: Users, color: 'from-blue-500 to-blue-600' },
    { label: 'سيحضر', value: stats.accepted, icon: CheckCircle, color: 'from-green-500 to-green-600' },
    { label: 'لن يحضر', value: stats.rejected, icon: XCircle, color: 'from-red-500 to-red-600' },
    { label: 'لم يرد', value: stats.pending, icon: Clock, color: 'from-yellow-500 to-yellow-600' },
  ];

  return (
    <Layout title="إدارة المدعوين">
      {/* Stats Cards */}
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

      {/* Search & Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute right-3 top-3 text-gray-400" size={18} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="بحث بالاسم أو الهاتف..."
              className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <select
            value={invitationFilter}
            onChange={(e) => setInvitationFilter(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="">كل الدعوات</option>
            {invitations.map(inv => (
              <option key={inv.id} value={inv.id}>{inv.title}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="">كل الحالات</option>
            <option value="ACCEPTED">🟢 سيحضر</option>
            <option value="REJECTED">🔴 لن يحضر</option>
            <option value="PENDING">🟡 لم يرد</option>
            <option value="MAYBE">⚪ ربما</option>
          </select>

          <button
            onClick={handleSearch}
            className="px-6 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2"
          >
            <Filter size={18} />
            تصفية
          </button>
        </div>

        <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-gray-100">
          <button
            onClick={() => { setEditingGuest(null); setIsModalOpen(true); }}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-lg"
          >
            <Plus size={18} />
            إضافة مدعو
          </button>
          
          <button
            onClick={() => exportCSV({
              search: searchTerm,
              status: statusFilter,
              invitation: invitationFilter
            })}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            <Download size={18} />
            تصدير Excel
          </button>
        </div>
      </div>

      {/* Guests Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-12 flex items-center justify-center">
            <div className="flex gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
            </div>
          </div>
        ) : guests.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="mx-auto text-gray-300 mb-4" size={64} />
            <p className="text-gray-500">لا يوجد مدعوين</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">المدعو</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">الدعوة</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">الهاتف</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">الحالة</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">تاريخ الرد</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {guests.map((guest) => (
                    <tr key={guest.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                            {guest.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800">{guest.name}</p>
                            <p className="text-xs text-gray-500">{guest.email || '—'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Link 
                          to={`/invitations/${guest.invitation_id}`}
                          className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                        >
                          {guest.invitation_title}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {guest.phone || '—'}
                      </td>
                      <td className="px-6 py-4">
                        <span className={getStatusBadge(guest.status, guest.status_color)}>
                          {guest.status_display}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {new Date(guest.created_at).toLocaleDateString('ar-SA')}
                      </td>
                      <td className="px-6 py-4">
                        <div className="relative">
                          <button
                            onClick={() => setOpenMenuId(openMenuId === guest.id ? null : guest.id)}
                            className="p-2 hover:bg-gray-100 rounded-lg"
                          >
                            <MoreVertical size={18} className="text-gray-600" />
                          </button>
                          
                          {openMenuId === guest.id && (
                            <>
                              <div className="fixed inset-0 z-10" onClick={() => setOpenMenuId(null)}></div>
                              <div className="absolute left-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 z-20 py-1">
                                <Link
                                  to={`/guests/${guest.id}`}
                                  onClick={() => setOpenMenuId(null)}
                                  className="w-full px-4 py-2 text-right hover:bg-gray-50 flex items-center gap-2 text-sm"
                                >
                                  <Eye size={16} />
                                  عرض
                                </Link>
                                <button
                                  onClick={() => {
                                    setEditingGuest(guest);
                                    setIsModalOpen(true);
                                    setOpenMenuId(null);
                                  }}
                                  className="w-full px-4 py-2 text-right hover:bg-gray-50 flex items-center gap-2 text-sm"
                                >
                                  <Edit size={16} />
                                  تعديل
                                </button>
                                <button
                                  onClick={() => {
                                    handleDelete(guest.id, guest.name);
                                    setOpenMenuId(null);
                                  }}
                                  className="w-full px-4 py-2 text-right hover:bg-gray-50 flex items-center gap-2 text-sm text-red-600"
                                >
                                  <Trash2 size={16} />
                                  حذف
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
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
                    onClick={() => fetchGuests(pagination.current_page + 1)}
                    disabled={!pagination.next}
                    className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                  >
                    السابق
                  </button>
                  <button
                    onClick={() => fetchGuests(pagination.current_page - 1)}
                    disabled={!pagination.previous}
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

      <GuestModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingGuest(null); }}
        guest={editingGuest}
        onSave={handleSave}
        invitations={invitations}
      />
    </Layout>
  );
};

export default GuestsList;