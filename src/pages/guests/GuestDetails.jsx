// src/pages/guests/GuestDetails.jsx
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowRight, User, Phone, Mail, Calendar, Users, 
  CheckCircle, XCircle, Clock, MessageCircle, Edit, Trash2
} from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { useGuest } from '../../hooks/useGuest';
import { useGuests } from '../../hooks/useGuests';

const GuestDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { guest, loading } = useGuest(id);
  const { deleteGuest } = useGuests();

  const handleDelete = async () => {
    if (window.confirm('هل أنت متأكد من حذف هذا المدعو؟')) {
      const success = await deleteGuest(id);
      if (success) navigate('/guests');
    }
  };

  if (loading) {
    return <Layout title="...">جاري التحميل</Layout>;
  }

  if (!guest) {
    return <Layout title="خطأ">المدعو غير موجود</Layout>;
  }

  const statusConfig = {
    ACCEPTED: { label: '🟢 سيحضر', color: 'bg-green-100 text-green-700 border-green-200' },
    REJECTED: { label: '🔴 لن يحضر', color: 'bg-red-100 text-red-700 border-red-200' },
    PENDING: { label: '🟡 لم يرد', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
    MAYBE: { label: '⚪ ربما', color: 'bg-gray-100 text-gray-700 border-gray-200' },
  };

  const status = statusConfig[guest.status] || statusConfig.PENDING;

  return (
    <Layout title={`تفاصيل: ${guest.name}`}>
      <Link 
        to="/guests" 
        className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6"
      >
        <ArrowRight size={20} />
        العودة للمدعوين
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <div className="flex items-start gap-6 mb-6">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-4xl font-bold shadow-lg">
                {guest.name?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">{guest.name}</h1>
                <span className={`inline-block px-4 py-2 rounded-lg font-semibold border-2 ${status.color}`}>
                  {status.label}
                </span>
              </div>
              <div className="flex gap-2">
                <button className="p-3 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100">
                  <Edit size={18} />
                </button>
                <button 
                  onClick={handleDelete}
                  className="p-3 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <Phone className="text-blue-500" size={20} />
                <div>
                  <p className="text-xs text-gray-500">رقم الهاتف</p>
                  <p className="font-semibold text-gray-800">{guest.phone || '—'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <Mail className="text-purple-500" size={20} />
                <div>
                  <p className="text-xs text-gray-500">البريد الإلكتروني</p>
                  <p className="font-semibold text-gray-800">{guest.email || '—'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <Calendar className="text-green-500" size={20} />
                <div>
                  <p className="text-xs text-gray-500">تاريخ الإضافة</p>
                  <p className="font-semibold text-gray-800">
                    {new Date(guest.created_at).toLocaleDateString('ar-SA')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <Users className="text-orange-500" size={20} />
                <div>
                  <p className="text-xs text-gray-500">الدعوة</p>
                  <Link 
                    to={`/invitations/${guest.invitation_id}`}
                    className="font-semibold text-blue-600 hover:text-blue-700"
                  >
                    {guest.invitation_title}
                  </Link>
                </div>
              </div>
            </div>

            {guest.notes && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-100">
                <p className="text-sm text-gray-600 mb-1 font-semibold">📝 ملاحظات:</p>
                <p className="text-gray-800">{guest.notes}</p>
              </div>
            )}
          </div>

          {/* WhatsApp Integration (Placeholder) */}
          {guest.phone && (
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl border border-green-200 p-6">
              <div className="flex items-center gap-3 mb-4">
                <MessageCircle className="text-green-600" size={24} />
                <h3 className="text-lg font-bold text-gray-800">📱 WhatsApp Integration</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-700">تم إرسال الرسالة</span>
                  <span className="text-xs text-gray-500 mr-auto">منذ يومين</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-700">تم التسليم</span>
                  <span className="text-xs text-gray-500 mr-auto">منذ يومين</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-700">تم فتح الرابط</span>
                  <span className="text-xs text-gray-500 mr-auto">منذ يوم</span>
                </div>
              </div>
              <button className="mt-4 w-full py-2.5 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600">
                إرسال رسالة جديدة
              </button>
            </div>
          )}
        </div>

        {/* Sidebar - Activity Log */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              📜 سجل المدعو
            </h3>
            
            {guest.audit_logs && guest.audit_logs.length > 0 ? (
              <div className="space-y-4">
                {guest.audit_logs.map((log, idx) => (
                  <div key={log.id} className="relative pr-6">
                    {idx !== guest.audit_logs.length - 1 && (
                      <div className="absolute right-2 top-6 bottom-0 w-0.5 bg-gray-200"></div>
                    )}
                    <div className="absolute right-0 top-1 w-4 h-4 rounded-full bg-blue-500 border-4 border-white shadow"></div>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-sm font-semibold text-gray-800">
                        {log.action === 'CREATE' && '📩 تم إرسال الدعوة'}
                        {log.action === 'UPDATE' && '✅ تم التحديث'}
                        {log.action === 'OTHER' && '👁️ فتح الدعوة'}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(log.timestamp).toLocaleString('ar-SA')}
                      </p>
                      {log.actor_name && (
                        <p className="text-xs text-gray-400 mt-1">بواسطة: {log.actor_name}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-8">لا توجد نشاطات</p>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default GuestDetails;