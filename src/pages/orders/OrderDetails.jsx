import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowRight, ShoppingCart, User, Package, CreditCard, Calendar,
  CheckCircle, XCircle, Clock, RotateCcw, Plus, DollarSign, Mail, Phone
} from 'lucide-react';
import Layout from '../../components/layout/Layout';
import RefundModal from '../../components/orders/RefundModal';
import api from '../../services/api';
import toast from 'react-hot-toast';

const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showRefundModal, setShowRefundModal] = useState(false);

  useEffect(() => { fetchOrder(); }, [id]);

  const fetchOrder = async () => {
    try {
      const res = await api.get(`/orders/${id}/`);
      setOrder(res.data);
    } catch (e) { toast.error('فشل في جلب الطلب'); }
    finally { setLoading(false); }
  };

  const handleUpdateStatus = async (status) => {
    if (!window.confirm(`تغيير الحالة إلى ${status}؟`)) return;
    try {
      await api.post(`/orders/${id}/update_status/`, { status });
      toast.success('تم التحديث');
      fetchOrder();
    } catch (e) { toast.error('فشل'); }
  };

  if (loading || !order) {
    return <Layout title="..."><div className="flex justify-center h-64 items-center"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div></div></Layout>;
  }

  const timelineIcons = {
    status_change: { icon: '🔄', color: 'blue' },
    cancelled: { icon: '❌', color: 'red' },
    payment_received: { icon: '💰', color: 'green' },
    refund_requested: { icon: '↩️', color: 'orange' },
    refund_approved: { icon: '✅', color: 'green' },
    refund_completed: { icon: '💵', color: 'green' },
    refund_rejected: { icon: '❌', color: 'red' },
    order_created: { icon: '📦', color: 'blue' },
  };

  return (
    <Layout title={`طلب ${order.order_number}`}>
      <Link to="/orders" className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6">
        <ArrowRight size={20} /> العودة للطلبات
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header Card */}
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-2xl text-white shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <ShoppingCart size={28} />
                  <h1 className="text-3xl font-bold">{order.order_number}</h1>
                </div>
                <p className="text-white/80">طلب {order.package_name || '—'}</p>
              </div>
              <span className="px-3 py-1.5 bg-white/20 backdrop-blur rounded-lg text-sm font-semibold">
                {order.status_display}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/20">
              <div>
                <p className="text-xs text-white/70">الإجمالي</p>
                <p className="text-2xl font-bold">{order.total} {order.currency}</p>
              </div>
              <div>
                <p className="text-xs text-white/70">حالة الدفع</p>
                <p className="text-lg font-bold">{order.payment_status_display}</p>
              </div>
              <div>
                <p className="text-xs text-white/70">تاريخ الإنشاء</p>
                <p className="text-sm font-bold">{new Date(order.created_at).toLocaleDateString('ar-SA')}</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="bg-white rounded-xl shadow-sm border p-4 flex flex-wrap gap-2">
            <select 
              onChange={(e) => e.target.value && handleUpdateStatus(e.target.value)}
              className="px-4 py-2 border rounded-lg"
              defaultValue=""
            >
              <option value="">تغيير الحالة...</option>
              <option value="PENDING">قيد الانتظار</option>
              <option value="PROCESSING">قيد المعالجة</option>
              <option value="COMPLETED">مكتمل</option>
              <option value="CANCELLED">ملغي</option>
            </select>
            {order.can_refund && order.payments?.length > 0 && (
              <button onClick={() => setShowRefundModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600">
                <RotateCcw size={16} /> طلب استرداد
              </button>
            )}
          </div>

          {/* Customer & Package */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <User className="text-blue-500" size={20} /> معلومات العميل
              </h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <User size={16} className="text-gray-400" />
                  <span className="text-sm font-medium">{order.user_name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail size={16} className="text-gray-400" />
                  <span className="text-sm">{order.user_email}</span>
                </div>
                {order.user_phone && (
                  <div className="flex items-center gap-3">
                    <Phone size={16} className="text-gray-400" />
                    <span className="text-sm">{order.user_phone}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Package className="text-purple-500" size={20} /> تفاصيل الباقة
              </h3>
              {order.package_details ? (
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-600">الباقة:</span><span className="font-bold">{order.package_name}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">المدة:</span><span className="font-bold">{order.package_details.duration_days} يوم</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">الدعوات:</span><span className="font-bold">{order.package_details.max_invitations}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">المدعوين/دعوة:</span><span className="font-bold">{order.package_details.max_guests_per_invitation}</span></div>
                </div>
              ) : <p className="text-gray-500">لا توجد باقة</p>}
            </div>
          </div>

          {/* Payments */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <CreditCard className="text-green-500" size={20} /> المدفوعات ({order.payments?.length || 0})
            </h3>
            {order.payments?.length > 0 ? (
              <div className="space-y-3">
                {order.payments.map((p) => (
                  <Link key={p.id} to={`/payments/${p.id}`}
                    className="block p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-mono font-bold text-blue-600">{p.payment_number}</p>
                        <p className="text-xs text-gray-500 mt-1">{p.method_display} • {p.gateway_name || 'بدون بوابة'}</p>
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-gray-800">{p.amount} {p.currency}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          p.status === 'PAID' ? 'bg-green-100 text-green-700' :
                          p.status === 'FAILED' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>{p.status_display}</span>
                      </div>
                    </div>
                    {p.refunded_amount > 0 && (
                      <p className="text-xs text-orange-600 mt-2">↩️ مسترد: {p.refunded_amount} • متاح: {p.available_for_refund}</p>
                    )}
                  </Link>
                ))}
              </div>
            ) : <p className="text-center text-gray-500 py-6">لا توجد مدفوعات</p>}
          </div>

          {/* Refunds */}
          {order.refunds?.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <RotateCcw className="text-orange-500" size={20} /> الاستردادات ({order.refunds.length})
              </h3>
              <div className="space-y-3">
                {order.refunds.map((r) => (
                  <Link key={r.id} to={`/refunds/${r.id}`}
                    className="block p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-mono font-bold text-orange-700">{r.refund_number}</p>
                        <p className="text-xs text-gray-600 mt-1 line-clamp-1">{r.reason}</p>
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-gray-800">{r.amount} {r.currency}</p>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-white text-orange-700">{r.status_display}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar - Timeline */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border p-6 sticky top-24">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Clock className="text-blue-500" size={20} /> سجل الأحداث
            </h3>
            {order.timeline?.length > 0 ? (
              <div className="space-y-4 relative">
                {order.timeline.map((t, idx) => {
                  const icon = timelineIcons[t.event_type] || { icon: '📌', color: 'gray' };
                  return (
                    <div key={t.id} className="relative pr-8">
                      {idx !== order.timeline.length - 1 && (
                        <div className="absolute right-3 top-8 bottom-0 w-0.5 bg-gray-200"></div>
                      )}
                      <div className={`absolute right-0 top-1 w-7 h-7 rounded-full bg-${icon.color}-100 flex items-center justify-center text-base`}>
                        {icon.icon}
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-sm font-semibold text-gray-800">{t.title}</p>
                        {t.description && <p className="text-xs text-gray-600 mt-1">{t.description}</p>}
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-gray-500">
                            {new Date(t.created_at).toLocaleString('ar-SA')}
                          </span>
                          {t.actor_name && <span className="text-xs text-blue-600">بواسطة {t.actor_name}</span>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-8">لا توجد أحداث</p>
            )}

            <div className="mt-6 pt-6 border-t space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-600">المجموع الفرعي:</span><span>{order.subtotal} {order.currency}</span></div>
              <div className="flex justify-between"><span className="text-gray-600">الضريبة:</span><span>{order.tax} {order.currency}</span></div>
              <div className="flex justify-between"><span className="text-gray-600">الخصم:</span><span>-{order.discount} {order.currency}</span></div>
              <div className="flex justify-between font-bold pt-2 border-t"><span>الإجمالي:</span><span className="text-lg">{order.total} {order.currency}</span></div>
              {order.refunded_amount > 0 && (
                <div className="flex justify-between text-red-600"><span>↩️ المسترد:</span><span>-{order.refunded_amount}</span></div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showRefundModal && (
        <RefundModal
          order={order}
          onClose={() => setShowRefundModal(false)}
          onSuccess={() => { setShowRefundModal(false); fetchOrder(); }}
        />
      )}
    </Layout>
  );
};

export default OrderDetails;