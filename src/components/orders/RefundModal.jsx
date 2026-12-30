import { useState } from 'react';
import { X, RotateCcw, AlertTriangle, DollarSign } from 'lucide-react';
import { useRefunds } from '../../hooks/useOrders';

const RefundModal = ({ order, onClose, onSuccess, preselectedPaymentId }) => {
  const { createRefund } = useRefunds();
  const [selectedPayment, setSelectedPayment] = useState(
    preselectedPaymentId || order.payments?.[0]?.id || ''
  );
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [reasonCode, setReasonCode] = useState('');
  const [loading, setLoading] = useState(false);

  const payment = order.payments?.find(p => p.id === parseInt(selectedPayment));
  const maxAmount = payment?.available_for_refund || 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPayment) return alert('اختر الدفعة');
    if (!amount || parseFloat(amount) <= 0) return alert('أدخل مبلغ صحيح');
    if (parseFloat(amount) > maxAmount) return alert(`المبلغ أكبر من المتاح (${maxAmount})`);
    if (!reason.trim()) return alert('اكتب سبب الاسترداد');

    setLoading(true);
    const success = await createRefund({
      payment: parseInt(selectedPayment),
      amount: parseFloat(amount),
      reason,
      reason_code: reasonCode,
    });
    setLoading(false);
    if (success) onSuccess();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="bg-gradient-to-r from-orange-500 to-red-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <RotateCcw size={24} />
              <h2 className="text-xl font-bold">طلب استرداد</h2>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-lg"><X size={20} /></button>
          </div>
          <p className="text-white/80 text-sm mt-1">الطلب: {order.order_number}</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Payment Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">الدفعة *</label>
            <select value={selectedPayment} onChange={(e) => { setSelectedPayment(e.target.value); setAmount(''); }}
              className="w-full px-4 py-2.5 border rounded-lg" required>
              <option value="">اختر الدفعة</option>
              {order.payments?.filter(p => p.status === 'PAID' || p.status === 'PARTIAL_REFUND').map(p => (
                <option key={p.id} value={p.id}>
                  {p.payment_number} - {p.amount} {p.currency} (متاح: {p.available_for_refund})
                </option>
              ))}
            </select>
          </div>

          {/* Amounts Info */}
          {payment && (
            <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-600">المبلغ الأصلي:</span><span className="font-bold">{payment.amount} {payment.currency}</span></div>
              <div className="flex justify-between"><span className="text-gray-600">المسترد سابقاً:</span><span className="font-bold text-orange-600">{payment.refunded_amount} {payment.currency}</span></div>
              <div className="flex justify-between pt-2 border-t"><span className="text-gray-600 font-medium">المتاح للاسترداد:</span><span className="font-bold text-green-600 text-lg">{payment.available_for_refund} {payment.currency}</span></div>
              {payment.gateway_payment_id && (
                <div className="flex justify-between text-xs text-gray-500 pt-2">
                  <span>Payment ID:</span>
                  <code className="font-mono">{payment.gateway_payment_id}</code>
                </div>
              )}
            </div>
          )}

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">المبلغ المطلوب استرداده *</label>
            <div className="relative">
              <DollarSign className="absolute right-3 top-3 text-gray-400" size={18} />
              <input type="number" step="0.01" value={amount}
                onChange={(e) => setAmount(e.target.value)}
                max={maxAmount} min="0"
                className="w-full pr-10 pl-4 py-2.5 border rounded-lg" required />
            </div>
            <div className="flex gap-2 mt-2">
              {[25, 50, 75, 100].map(p => (
                <button key={p} type="button" onClick={() => setAmount((maxAmount * p / 100).toFixed(2))}
                  className="px-3 py-1 text-xs border rounded-lg hover:bg-gray-50">{p}%</button>
              ))}
            </div>
          </div>

          {/* Reason Code */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">كود السبب</label>
            <select value={reasonCode} onChange={(e) => setReasonCode(e.target.value)} className="w-full px-4 py-2.5 border rounded-lg">
              <option value="">اختر كود (اختياري)</option>
              <option value="CUSTOMER_REQUEST">طلب العميل</option>
              <option value="DUPLICATE">دفع مكرر</option>
              <option value="FRAUDULENT">عملية احتيالية</option>
              <option value="PRODUCT_NOT_RECEIVED">المنتج لم يصل</option>
              <option value="DEFECTIVE">منتج معيب</option>
              <option value="OTHER">أخرى</option>
            </select>
          </div>

          {/* Reason */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">السبب التفصيلي *</label>
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows="3"
              className="w-full px-4 py-2.5 border rounded-lg" placeholder="اشرح سبب الاسترداد..." required />
          </div>

          {/* Warning */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex gap-3">
            <AlertTriangle className="text-yellow-600 flex-shrink-0" size={20} />
            <p className="text-xs text-yellow-800">
              سيتم إرسال طلب الاسترداد إلى بوابة الدفع ({payment?.gateway_name || 'غير محددة'}) لتنفيذ الاسترداد الفعلي للعميل بعد الموافقة.
            </p>
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <button type="submit" disabled={loading}
              className="flex-1 bg-orange-500 text-white py-2.5 rounded-lg font-semibold hover:bg-orange-600 disabled:opacity-50">
              {loading ? 'جاري الإنشاء...' : 'تأكيد الاسترداد'}
            </button>
            <button type="button" onClick={onClose} className="px-6 py-2.5 border rounded-lg hover:bg-gray-50">إلغاء</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RefundModal;