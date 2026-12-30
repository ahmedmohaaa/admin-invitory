// src/components/guests/GuestModal.jsx
import { useState, useEffect } from 'react';
import { X, User, Phone, Mail, Users, FileText } from 'lucide-react';
import api from '../../services/api';

const GuestModal = ({ isOpen, onClose, guest, onSave, invitations }) => {
  const [formData, setFormData] = useState({
    name: '', phone: '', email: '', notes: '', 
    invitation: '', status: 'PENDING'
  });
  const [loading, setLoading] = useState(false);
  const isEdit = !!guest;

  useEffect(() => {
    if (guest) {
      setFormData({
        name: guest.name || '',
        phone: guest.phone || '',
        email: guest.email || '',
        notes: guest.notes || '',
        invitation: guest.invitation_id || '',
        status: guest.status || 'PENDING'
      });
    } else {
      setFormData({
        name: '', phone: '', email: '', notes: '',
        invitation: '', status: 'PENDING'
      });
    }
  }, [guest, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const success = await onSave(formData, guest?.id);
    setLoading(false);
    if (success) onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">
              {isEdit ? '✏️ تعديل المدعو' : '➕ إضافة مدعو جديد'}
            </h2>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              الاسم <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User className="absolute right-3 top-3 text-gray-400" size={18} />
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="محمد أحمد"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                رقم الهاتف
              </label>
              <div className="relative">
                <Phone className="absolute right-3 top-3 text-gray-400" size={18} />
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="01012345678"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                البريد الإلكتروني
              </label>
              <div className="relative">
                <Mail className="absolute right-3 top-3 text-gray-400" size={18} />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="example@mail.com"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              الدعوة <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <FileText className="absolute right-3 top-3 text-gray-400" size={18} />
              <select
                value={formData.invitation}
                onChange={(e) => setFormData({...formData, invitation: e.target.value})}
                className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
                disabled={isEdit}
              >
                <option value="">اختر الدعوة</option>
                {invitations.map(inv => (
                  <option key={inv.id} value={inv.id}>{inv.title}</option>
                ))}
              </select>
            </div>
          </div>

          {isEdit && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                حالة الحضور
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value})}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="PENDING">🟡 لم يرد</option>
                <option value="ACCEPTED">🟢 سيحضر</option>
                <option value="REJECTED">🔴 لن يحضر</option>
                <option value="MAYBE">⚪ ربما</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ملاحظات
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
              rows="3"
              placeholder="ملاحظات إضافية..."
            />
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white py-2.5 rounded-lg font-medium hover:shadow-lg transition-all disabled:opacity-50"
            >
              {loading ? 'جاري الحفظ...' : (isEdit ? 'حفظ التعديلات' : 'إضافة المدعو')}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default GuestModal;