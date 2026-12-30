import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { RotateCcw, Search, Eye, TrendingUp, DollarSign, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { useRefunds } from '../../hooks/useOrders';

const RefundsList = () => {
  const navigate = useNavigate();
  const { refunds, loading, stats, pagination, fetchRefunds, fetchStats, processRefund } = useRefunds();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => { fetchRefunds(); fetchStats(); }, []);

  const handleSearch = () => fetchRefunds(1, { search, status: statusFilter });

  const statusBadge = (status) => {
    const map = {
      REQUESTED: { label: '📨 مطلوب', color: 'bg-blue-100 text-blue-700' },
      APPROVED: { label: '✅ موافق', color: 'bg-green-100 text-green-700' },
      PROCESSING: { label: '⚙️ قيد المعالجة', color: 'bg-purple-100 text-purple-700' },
      COMPLETED: { label: '💵 مكتمل', color: 'bg-emerald-100 text-emerald-700' },
      REJECTED: { label: '❌ مرفوض', color: 'bg-red-100 text-red-700' },
      FAILED: { label: '⚠️ فشل', color: 'bg-orange-100 text-orange-700' },
    };
    return map[status] || map.REQUESTED;
  };

  const statCards = stats ? [
    { label: 'إجمالي الطلبات', value: stats.total, icon: RotateCcw, color: 'from-blue-500 to-indigo-600' },
    { label: 'قيد المراجعة', value: stats.requested, icon: Clock, color: 'from-yellow-500 to-amber-600' },
    { label: 'مكتملة', value: stats.completed, icon: CheckCircle, color: 'from-green-500 to-emerald-600' },
    { label: 'إجمالي المسترد', value: `${stats.total_amount?.toLocaleString()} ج`, icon: DollarSign, color: 'from-purple-500 to-pink-600' },
  ] : [];

  const handleProcess = async (id) => {
    if (window.confirm('بدء معالجة الاسترداد عبر بوابة الدفع؟')) {
      const success = await processRefund(id, 'process');
      if (success) {
        fetchRefunds(pagination.current_page);
        fetchStats();
      }
    }
  };

  const handleApprove = async (id) => {
    const success = await processRefund(id, 'approve', { notes: '' });
    if (success) {
      fetchRefunds(pagination.current_page);
      fetchStats();
    }
  };

  const handleReject = async (id) => {
    const reason = prompt('سبب الرفض:');
    if (reason === null) return;
    const success = await processRefund(id, 'reject', { reason });
    if (success) {
      fetchRefunds(pagination.current_page);
      fetchStats();
    }
  };

  return (
    <Layout title="إدارة الاستردادات">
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative md:col-span-2">
            <Search className="absolute right-3 top-3 text-gray-400" size={18} />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="🔍 بحث برقم الاسترداد، الطلب، أو العميل..."
              className="w-full pr-10 pl-4 py-2.5 border rounded-lg"
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()} />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-2.5 border rounded-lg">
            <option value="">كل الحالات</option>
            <option value="REQUESTED">📨 مطلوب</option>
            <option value="APPROVED">✅ موافق</option>
            <option value="PROCESSING">⚙️ قيد المعالجة</option>
            <option value="COMPLETED">💵 مكتمل</option>
            <option value="REJECTED">❌ مرفوض</option>
            <option value="FAILED">⚠️ فشل</option>
          </select>
          <button onClick={handleSearch} className="px-6 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 md:col-span-3">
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
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">رقم الاسترداد</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">العميل</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">الطلب</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">المبلغ</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">السبب</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">الحالة</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">التاريخ</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {refunds.length === 0 ? (
                    <tr><td colSpan="8" className="p-12 text-center text-gray-500">لا توجد استردادات</td></tr>
                  ) : refunds.map((r) => {
                    const sb = statusBadge(r.status);
                    return (
                      <tr key={r.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <p className="font-mono font-bold text-orange-600 text-sm">{r.refund_number}</p>
                          {r.gateway_refund_id && (
                            <p className="text-xs text-gray-500 mt-0.5 font-mono truncate max-w-[120px]">
                              Gateway: {r.gateway_refund_id}
                            </p>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-800">{r.user_name}</td>
                        <td className="px-6 py-4">
                          <button onClick={() => navigate(`/orders?q=${r.order_number}`)}
                            className="text-sm text-blue-600 hover:text-blue-700 font-mono font-bold">
                            {r.order_number}
                          </button>
                        </td>
                        <td className="px-6 py-4 font-bold text-gray-800">{r.amount} {r.currency}</td>
                        <td className="px-6 py-4 text-xs text-gray-600 max-w-[200px] truncate" title={r.reason}>{r.reason}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${sb.color}`}>{sb.label}</span>
                        </td>
                        <td className="px-6 py-4 text-xs text-gray-500">{new Date(r.created_at).toLocaleString('ar-SA')}</td>
                        <td className="px-6 py-4">
                          <div className="flex gap-1">
                            <button onClick={() => navigate(`/refunds/${r.id}`)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg" title="عرض">
                              <Eye size={16} />
                            </button>
                            {r.status === 'REQUESTED' && (
                              <>
                                <button onClick={() => handleApprove(r.id)}
                                  className="p-2 text-green-600 hover:bg-green-50 rounded-lg" title="موافقة">
                                  <CheckCircle size={16} />
                                </button>
                                <button onClick={() => handleReject(r.id)}
                                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg" title="رفض">
                                  <XCircle size={16} />
                                </button>
                              </>
                            )}
                            {r.status === 'APPROVED' && (
                              <button onClick={() => handleProcess(r.id)}
                                className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg" title="بدء المعالجة">
                                <AlertCircle size={16} />
                              </button>
                            )}
                          </div>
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
                  <button onClick={() => fetchRefunds(pagination.current_page - 1)} disabled={!pagination.previous}
                    className="px-4 py-2 border rounded-lg disabled:opacity-50">السابق</button>
                  <button onClick={() => fetchRefunds(pagination.current_page + 1)} disabled={!pagination.next}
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

export default RefundsList;