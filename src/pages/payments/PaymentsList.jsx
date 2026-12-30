import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Search, Eye, TrendingUp, DollarSign, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { usePayments } from '../../hooks/useOrders';

const PaymentsList = () => {
  const navigate = useNavigate();
  const { payments, loading, stats, pagination, fetchPayments, fetchStats } = usePayments();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');

  useEffect(() => { fetchPayments(); fetchStats(); }, []);

  const handleSearch = () => fetchPayments(1, { search, status: statusFilter, method: methodFilter });

  const statusBadge = (status) => {
    const map = {
      PENDING: { label: '⏳ قيد الانتظار', color: 'bg-yellow-100 text-yellow-700' },
      PAID: { label: '✅ ناجح', color: 'bg-green-100 text-green-700' },
      FAILED: { label: '❌ فشل', color: 'bg-red-100 text-red-700' },
      CANCELLED: { label: '⚫ ملغي', color: 'bg-gray-100 text-gray-700' },
      REFUNDED: { label: '↩️ مسترد بالكامل', color: 'bg-orange-100 text-orange-700' },
      PARTIAL_REFUND: { label: '↩️ مسترد جزئياً', color: 'bg-purple-100 text-purple-700' },
    };
    return map[status] || map.PENDING;
  };

  const methodBadge = (method) => {
    const map = {
      VISA: '💳 فيزا',
      MASTERCARD: '💳 ماستركارد',
      VODAFONE_CASH: '📱 فودافون كاش',
      INSTAPAY: '⚡ إنستاباي',
      BANK_TRANSFER: '🏦 تحويل بنكي',
      WALLET: '👛 محفظة',
      OTHER: '💰 أخرى',
    };
    return map[method] || method;
  };

  const statCards = stats ? [
    { label: 'إجمالي المدفوعات', value: stats.total, icon: CreditCard, color: 'from-blue-500 to-indigo-600' },
    { label: 'ناجحة', value: stats.paid, icon: CheckCircle, color: 'from-green-500 to-emerald-600' },
    { label: 'فاشلة', value: stats.failed, icon: XCircle, color: 'from-red-500 to-rose-600' },
    { label: 'إجمالي المبالغ', value: `${stats.total_amount?.toLocaleString()} ج`, icon: DollarSign, color: 'from-purple-500 to-pink-600' },
  ] : [];

  return (
    <Layout title="إدارة المدفوعات">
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

      {/* Payment Methods Stats */}
      {stats?.by_method?.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
          <h3 className="font-bold text-gray-800 mb-4">📊 توزيع طرق الدفع</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {stats.by_method.map((m, i) => (
              <div key={i} className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500">{methodBadge(m.method)}</p>
                <p className="font-bold text-gray-800 mt-1">{m.count} دفعة</p>
                <p className="text-sm text-green-600 font-semibold">{parseFloat(m.total).toLocaleString()} ج</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative md:col-span-2">
            <Search className="absolute right-3 top-3 text-gray-400" size={18} />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="🔍 بحث برقم الدفعة أو Payment ID..."
              className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg"
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()} />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-2.5 border rounded-lg">
            <option value="">كل الحالات</option>
            <option value="PENDING">قيد الانتظار</option>
            <option value="PAID">ناجح</option>
            <option value="FAILED">فشل</option>
            <option value="REFUNDED">مسترد</option>
            <option value="PARTIAL_REFUND">مسترد جزئياً</option>
          </select>
          <select value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)} className="px-4 py-2.5 border rounded-lg">
            <option value="">كل طرق الدفع</option>
            <option value="VISA">فيزا</option>
            <option value="MASTERCARD">ماستركارد</option>
            <option value="VODAFONE_CASH">فودافون كاش</option>
            <option value="INSTAPAY">إنستاباي</option>
            <option value="BANK_TRANSFER">تحويل بنكي</option>
          </select>
          <button onClick={handleSearch} className="px-6 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 md:col-span-4">
            تطبيق الفلاتر
          </button>
        </div>
      </div>

      {/* Table */}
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
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">رقم الدفعة</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">العميل</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">الطلب</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">المبلغ</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">الطريقة</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">البوابة</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">الحالة</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">التاريخ</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {payments.length === 0 ? (
                    <tr><td colSpan="9" className="p-12 text-center text-gray-500">لا توجد مدفوعات</td></tr>
                  ) : payments.map((p) => {
                    const sb = statusBadge(p.status);
                    return (
                      <tr key={p.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-mono font-bold text-blue-600 text-sm">{p.payment_number}</p>
                            {p.gateway_payment_id && (
                              <p className="text-xs text-gray-500 mt-0.5 font-mono truncate max-w-[120px]" title={p.gateway_payment_id}>
                                ID: {p.gateway_payment_id}
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-800">{p.user_name}</td>
                        <td className="px-6 py-4">
                          <button onClick={() => navigate(`/orders?q=${p.order_number}`)}
                            className="text-sm text-blue-600 hover:text-blue-700 font-mono font-bold">
                            {p.order_number}
                          </button>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-bold text-gray-800">{p.amount} {p.currency}</p>
                          {p.refunded_amount > 0 && (
                            <p className="text-xs text-orange-600">↩️ مسترد: {p.refunded_amount}</p>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">{methodBadge(p.method)}</td>
                        <td className="px-6 py-4">
                          {p.gateway_name ? (
                            <span className="px-2 py-1 text-xs bg-purple-100 text-purple-700 rounded-full font-semibold">
                              {p.gateway_name}
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400">—</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${sb.color}`}>{sb.label}</span>
                        </td>
                        <td className="px-6 py-4 text-xs text-gray-500">
                          {p.paid_at 
                            ? new Date(p.paid_at).toLocaleString('ar-SA')
                            : new Date(p.created_at).toLocaleDateString('ar-SA')
                          }
                        </td>
                        <td className="px-6 py-4">
                          <button onClick={() => navigate(`/payments/${p.id}`)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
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
                  <button onClick={() => fetchPayments(pagination.current_page - 1)} disabled={!pagination.previous}
                    className="px-4 py-2 border rounded-lg disabled:opacity-50">السابق</button>
                  <button onClick={() => fetchPayments(pagination.current_page + 1)} disabled={!pagination.next}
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

export default PaymentsList;