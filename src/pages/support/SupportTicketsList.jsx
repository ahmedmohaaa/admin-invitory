import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, Search, Eye, TrendingUp, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { useSupportTickets } from '../../hooks/useSupportTickets';

const SupportTicketsList = () => {
  const navigate = useNavigate();
  const { tickets, loading, stats, pagination, fetchTickets, fetchStats } = useSupportTickets();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  useEffect(() => { fetchTickets(); fetchStats(); }, []);

  const handleSearch = () => fetchTickets(1, { search, status: statusFilter, priority: priorityFilter });

  const statusBadge = (status) => {
    const map = {
      NEW: { label: ' جديدة', color: 'bg-blue-100 text-blue-700' },
      REPLIED: { label: '✅ تم الرد', color: 'bg-green-100 text-green-700' },
      CLOSED: { label: ' مغلقة', color: 'bg-gray-100 text-gray-700' },
    };
    return map[status] || map.NEW;
  };

  const priorityBadge = (priority) => {
    const map = {
      LOW: { label: 'منخفضة', color: 'bg-gray-100 text-gray-700' },
      MEDIUM: { label: 'متوسطة', color: 'bg-blue-100 text-blue-700' },
      HIGH: { label: 'عالية', color: 'bg-orange-100 text-orange-700' },
      URGENT: { label: ' عاجلة', color: 'bg-red-100 text-red-700' },
    };
    return map[priority] || map.MEDIUM;
  };

  const statCards = stats ? [
    { label: 'إجمالي التذاكر', value: stats.total, icon: MessageSquare, color: 'from-blue-500 to-indigo-600' },
    { label: 'جديدة', value: stats.new, icon: Clock, color: 'from-yellow-500 to-amber-600' },
    { label: 'تم الرد', value: stats.replied, icon: CheckCircle, color: 'from-green-500 to-emerald-600' },
    { label: 'عاجلة', value: stats.urgent + stats.high, icon: AlertCircle, color: 'from-red-500 to-rose-600' },
  ] : [];

  return (
    <Layout title="إدارة الدعم الفني">
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {statCards.map((s, i) => (
            <div key={i} className={`bg-gradient-to-br ${s.color} p-6 rounded-xl shadow-lg text-white`}>
              <s.icon size={24} className="mb-2 opacity-80" />
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-sm opacity-90 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative md:col-span-2">
            <Search className="absolute right-3 top-3 text-gray-400" size={18} />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="🔍 بحث بالموضوع أو المستخدم..."
              className="w-full pr-10 pl-4 py-2.5 border rounded-lg"
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()} />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-2.5 border rounded-lg">
            <option value="">كل الحالات</option>
            <option value="NEW"> جديدة</option>
            <option value="REPLIED">✅ تم الرد</option>
            <option value="CLOSED">🔒 مغلقة</option>
          </select>
          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="px-4 py-2.5 border rounded-lg">
            <option value="">كل الأولويات</option>
            <option value="URGENT"> عاجلة</option>
            <option value="HIGH">🟠 عالية</option>
            <option value="MEDIUM"> متوسطة</option>
            <option value="LOW">⚪ منخفضة</option>
          </select>
          <button onClick={handleSearch} className="px-6 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 md:col-span-4">
            تطبيق الفلاتر
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">المستخدم</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">الموضوع</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">الأولوية</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">الحالة</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">التاريخ</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {tickets.length === 0 ? (
                    <tr><td colSpan="6" className="p-12 text-center text-gray-500">لا توجد تذاكر</td></tr>
                  ) : tickets.map((t) => {
                    const sb = statusBadge(t.status);
                    const pb = priorityBadge(t.priority);
                    return (
                      <tr key={t.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                              {t.user_name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-medium text-gray-800 text-sm">{t.user_name}</p>
                              <p className="text-xs text-gray-500">{t.user_email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-semibold text-gray-800 text-sm">{t.subject}</p>
                          <p className="text-xs text-gray-500 mt-1 line-clamp-1">{t.message}</p>
                        </td>
                        <td className="px-6 py-4"><span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${pb.color}`}>{pb.label}</span></td>
                        <td className="px-6 py-4"><span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${sb.color}`}>{sb.label}</span></td>
                        <td className="px-6 py-4 text-xs text-gray-500">{new Date(t.created_at).toLocaleString('ar-SA')}</td>
                        <td className="px-6 py-4">
                          <button onClick={() => navigate(`/support-tickets/${t.id}`)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Eye size={16} /></button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {pagination.total_pages > 1 && (
              <div className="px-6 py-4 border-t flex justify-between">
                <p className="text-sm text-gray-600">صفحة {pagination.current_page} من {pagination.total_pages}</p>
                <div className="flex gap-2">
                  <button onClick={() => fetchTickets(pagination.current_page - 1)} disabled={!pagination.previous}
                    className="px-4 py-2 border rounded-lg disabled:opacity-50">السابق</button>
                  <button onClick={() => fetchTickets(pagination.current_page + 1)} disabled={!pagination.next}
                    className="px-4 py-2 border rounded-lg disabled:opacity-50">التالي</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
};

export default SupportTicketsList;