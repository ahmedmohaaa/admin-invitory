import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Search, Eye, TrendingUp, DollarSign, CheckCircle, XCircle, RotateCcw, Clock } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { useOrders } from '../../hooks/useOrders';

const OrdersList = () => {
  const navigate = useNavigate();
  const { orders, loading, stats, pagination, fetchOrders, fetchStats } = useOrders();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('');

  useEffect(() => { fetchOrders(); fetchStats(); }, []);

  const handleSearch = () => fetchOrders(1, { search, status: statusFilter, payment_status: paymentStatusFilter });

  const statusBadge = (status) => {
    const map = {
      PENDING: { label: '⏳ قيد الانتظار', color: 'bg-yellow-100 text-yellow-700' },
      PAID: { label: '💰 مدفوع', color: 'bg-blue-100 text-blue-700' },
      PROCESSING: { label: '⚙️ قيد المعالجة', color: 'bg-purple-100 text-purple-700' },
      COMPLETED: { label: '✅ مكتمل', color: 'bg-green-100 text-green-700' },
      CANCELLED: { label: '❌ ملغي', color: 'bg-gray-100 text-gray-700' },
      REFUNDED: { label: '↩️ مسترد', color: 'bg-red-100 text-red-700' },
      PARTIAL_REFUND: { label: '↩️ مسترد جزئياً', color: 'bg-orange-100 text-orange-700' },
    };
    return map[status] || map.PENDING;
  };

  const paymentBadge = (status) => {
    const map = {
      UNPAID: { label: 'غير مدفوع', color: 'bg-gray-100 text-gray-700' },
      PAID: { label: 'مدفوع', color: 'bg-green-100 text-green-700' },
      FAILED: { label: 'فشل', color: 'bg-red-100 text-red-700' },
      REFUNDED: { label: 'مسترد', color: 'bg-orange-100 text-orange-700' },
    };
    return map[status] || map.UNPAID;
  };

  const statCards = stats ? [
    { label: 'إجمالي الطلبات', value: stats.total, icon: ShoppingCart, color: 'from-blue-500 to-indigo-600' },
    { label: 'المكتملة', value: stats.completed, icon: CheckCircle, color: 'from-green-500 to-emerald-600' },
    { label: 'المستردة', value: stats.refunded, icon: RotateCcw, color: 'from-orange-500 to-amber-600' },
    { label: 'الإيرادات', value: `${stats.total_revenue?.toLocaleString()} ج`, icon: DollarSign, color: 'from-purple-500 to-pink-600' },
  ] : [];

  return (
    <Layout title="إدارة الطلبات">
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

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative md:col-span-2">
            <Search className="absolute right-3 top-3 text-gray-400" size={18} />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="🔍 بحث برقم الطلب، اسم العميل..."
              className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg"
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()} />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-2.5 border rounded-lg">
            <option value="">كل الحالات</option>
            <option value="PENDING">قيد الانتظار</option>
            <option value="COMPLETED">مكتمل</option>
            <option value="CANCELLED">ملغي</option>
            <option value="REFUNDED">مسترد</option>
            <option value="PARTIAL_REFUND">مسترد جزئياً</option>
          </select>
          <select value={paymentStatusFilter} onChange={(e) => setPaymentStatusFilter(e.target.value)} className="px-4 py-2.5 border rounded-lg">
            <option value="">كل حالات الدفع</option>
            <option value="UNPAID">غير مدفوع</option>
            <option value="PAID">مدفوع</option>
            <option value="FAILED">فشل</option>
          </select>
          <button onClick={handleSearch} className="px-6 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 md:col-span-4 md:col-start-4">
            تطبيق الفلاتر
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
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
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">رقم الطلب</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">العميل</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">الباقة</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">المبلغ</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">الحالة</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">الدفع</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">التاريخ</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.length === 0 ? (
                    <tr><td colSpan="8" className="p-12 text-center text-gray-500">لا توجد طلبات</td></tr>
                  ) : orders.map((order) => {
                    const sb = statusBadge(order.status);
                    const pb = paymentBadge(order.payment_status);
                    return (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-mono text-sm font-bold text-blue-600">{order.order_number}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                              {order.user_name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-medium text-gray-800 text-sm">{order.user_name}</p>
                              <p className="text-xs text-gray-500">{order.user_email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">{order.package_name || '—'}</td>
                        <td className="px-6 py-4 font-bold text-gray-800">
                          {order.total} {order.currency}
                          {order.refunded_amount > 0 && (
                            <p className="text-xs text-red-500">مسترد: {order.refunded_amount}</p>
                          )}
                        </td>
                        <td className="px-6 py-4"><span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${sb.color}`}>{sb.label}</span></td>
                        <td className="px-6 py-4"><span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${pb.color}`}>{pb.label}</span></td>
                        <td className="px-6 py-4 text-xs text-gray-500">{new Date(order.created_at).toLocaleDateString('ar-SA')}</td>
                        <td className="px-6 py-4">
                          <button onClick={() => navigate(`/orders/${order.id}`)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                            <Eye size={16} />
                          </button>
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
                  <button onClick={() => fetchOrders(pagination.current_page - 1)} disabled={!pagination.previous}
                    className="px-4 py-2 border rounded-lg disabled:opacity-50">السابق</button>
                  <button onClick={() => fetchOrders(pagination.current_page + 1)} disabled={!pagination.next}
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

export default OrdersList;