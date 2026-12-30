import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowRight, CreditCard, User, CheckCircle, XCircle, Clock,
  RotateCcw, DollarSign, Mail, Phone, AlertTriangle
} from 'lucide-react';
import Layout from '../../components/layout/Layout';
import RefundModal from '../../components/orders/RefundModal';
import api from '../../services/api';
import toast from 'react-hot-toast';

const PaymentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState(null);
  const [showRefundModal, setShowRefundModal] = useState(false);

  useEffect(() => { fetchPayment(); }, [id]);

  const fetchPayment = async () => {
    try {
      const res = await api.get(`/payments/${id}/`);
      setPayment(res.data);
      // جلب تفاصيل الطلب المرتبط
      if (res.data.order_id) {
        const orderRes = await api.get(`/orders/${res.data.order_id}/`);
        setOrder(orderRes.data);
      }
    } catch (e) { toast.error('فشل في جلب الدفعة'); }
    finally { setLoading(false); }
  };

  if (loading || !payment) {
    return <Layout title="..."><div className="flex justify-center h-64 items-center"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div></div></Layout>;
  }

  const canRefund = payment.status === 'PAID' || payment.status === 'PARTIAL_REFUND';

  return (
    <Layout title={`دفعة ${payment.payment_number}`}>
      <Link to="/payments" className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6">
        <ArrowRight size={20} /> العودة للمدفوعات
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <div className={`p-6 rounded-2xl text-white shadow-xl ${
            payment.status === 'PAID' ? 'bg-gradient-to-br from-green-500 to-emerald-600' :
            payment.status === 'FAILED' ? 'bg-gradient-to-br from-red-500 to-rose-600' :
            'bg-gradient-to-br from-blue-500 to-indigo-600'
          }`}>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <CreditCard size={28} />
                  <h1 className="text-3xl font-bold">{payment.payment_number}</h1>
                </div>
                <p className="text-white/80">طلب {payment.order_number}</p>
              </div>
              <span className="px-3 py-1.5 bg-white/20 backdrop-blur rounded-lg text-sm font-semibold">
                {payment.status_display}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/20">
              <div>
                <p className="text-xs text-white/70">المبلغ</p>
                <p className="text-2xl font-bold">{payment.amount} {payment.currency}</p>
              </div>
              <div>
                <p className="text-xs text-white/70">طريقة الدفع</p>
                <p className="text-lg font-bold">{payment.method_display}</p>
              </div>
              <div>
                <p className="text-xs text-white/70">تاريخ الدفع</p>
                <p className="text-sm font-bold">
                  {payment.paid_at ? new Date(payment.paid_at).toLocaleString('ar-SA') : '—'}
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          {canRefund && order && (
            <button onClick={() => setShowRefundModal(true)}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 font-semibold">
              <RotateCcw size={18} /> طلب استرداد من هذه الدفعة
            </button>
          )}

          {/* Gateway Info */}
          {(payment.gateway_name || payment.gateway_payment_id) && (
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                🔗 معلومات بوابة الدفع
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {payment.gateway_name && (
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <p className="text-xs text-purple-600">اسم البوابة</p>
                    <p className="font-bold text-gray-800">{payment.gateway_name}</p>
                  </div>
                )}
                {payment.gateway_payment_id && (
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-xs text-blue-600">Payment ID</p>
                    <code className="font-mono text-sm text-gray-800 break-all">{payment.gateway_payment_id}</code>
                  </div>
                )}
                {payment.gateway_transaction_id && (
                  <div className="p-3 bg-green-50 rounded-lg">
                    <p className="text-xs text-green-600">Transaction ID</p>
                    <code className="font-mono text-sm text-gray-800 break-all">{payment.gateway_transaction_id}</code>
                  </div>
                )}
                {payment.gateway_customer_id && (
                  <div className="p-3 bg-orange-50 rounded-lg">
                    <p className="text-xs text-orange-600">Customer ID</p>
                    <code className="font-mono text-sm text-gray-800 break-all">{payment.gateway_customer_id}</code>
                  </div>
                )}
              </div>
              {Object.keys(payment.gateway_metadata || {}).length > 0 && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-600 mb-2">بيانات إضافية (Metadata):</p>
                  <pre className="text-xs text-gray-700 overflow-auto">
                    {JSON.stringify(payment.gateway_metadata, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* Refunds */}
          {payment.refunds?.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <RotateCcw className="text-orange-500" size={20} /> سجل الاستردادات ({payment.refunds.length})
              </h3>
              <div className="space-y-3">
                {payment.refunds.map((r) => (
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

          {/* Failure Reason */}
          {payment.failure_reason && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex gap-3">
              <AlertTriangle className="text-red-600 flex-shrink-0" size={24} />
              <div>
                <h3 className="font-bold text-red-800 mb-1">سبب الفشل</h3>
                <p className="text-sm text-red-700">{payment.failure_reason}</p>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Customer Info */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <User className="text-blue-500" size={20} /> معلومات العميل
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <User size={16} className="text-gray-400" />
                <span className="text-sm font-medium">{payment.user_name}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={16} className="text-gray-400" />
                <span className="text-sm">{payment.user_email}</span>
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="font-bold text-gray-800 mb-4">📊 الملخص المالي</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-600">المبلغ الأصلي:</span><span className="font-bold">{payment.amount} {payment.currency}</span></div>
              <div className="flex justify-between"><span className="text-gray-600">المسترد:</span><span className="font-bold text-orange-600">-{payment.refunded_amount} {payment.currency}</span></div>
              <div className="flex justify-between pt-3 border-t font-bold text-base">
                <span>الصافي:</span>
                <span className="text-green-600">{payment.amount - payment.refunded_amount} {payment.currency}</span>
              </div>
              <div className="flex justify-between pt-3 border-t">
                <span className="text-gray-600">متاح للاسترداد:</span>
                <span className="font-bold text-blue-600">{payment.available_for_refund} {payment.currency}</span>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="font-bold text-gray-800 mb-4">📅 التواريخ</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-600">تاريخ الإنشاء:</span><span>{new Date(payment.created_at).toLocaleString('ar-SA')}</span></div>
              <div className="flex justify-between"><span className="text-gray-600">تاريخ الدفع:</span><span>{payment.paid_at ? new Date(payment.paid_at).toLocaleString('ar-SA') : '—'}</span></div>
              <div className="flex justify-between"><span className="text-gray-600">آخر تحديث:</span><span>{new Date(payment.updated_at).toLocaleString('ar-SA')}</span></div>
            </div>
          </div>
        </div>
      </div>

      {showRefundModal && order && (
        <RefundModal
          order={order}
          onClose={() => setShowRefundModal(false)}
          onSuccess={() => { setShowRefundModal(false); fetchPayment(); }}
          preselectedPaymentId={payment.id}
        />
      )}
    </Layout>
  );
};

export default PaymentDetails;