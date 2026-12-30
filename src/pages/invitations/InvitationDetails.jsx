// src/pages/invitations/InvitationDetails.jsx
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { 
  ArrowRight, Mail, Calendar, Clock, MapPin, Users, 
  CheckCircle, XCircle, Edit, Trash2, Eye, ExternalLink,
  Share2, Download, TrendingUp
} from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { useInvitations } from '../../hooks/useInvitations';
import api from '../../services/api';

const InvitationDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invitation, setInvitation] = useState(null);
  const [loading, setLoading] = useState(true);
  const { publishInvitation, unpublishInvitation, deleteInvitation } = useInvitations();

  useEffect(() => {
    fetchInvitation();
  }, [id]);

  const fetchInvitation = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/invitations/${id}/`);
      setInvitation(response.data);
    } catch (error) {
      console.error('Fetch invitation error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`هل أنت متأكد من حذف الدعوة "${invitation?.title}"؟`)) {
      const success = await deleteInvitation(id);
      if (success) navigate('/invitations');
    }
  };

  const handleTogglePublish = async () => {
    const success = invitation.status === 'ACTIVE'
      ? await unpublishInvitation(id)
      : await publishInvitation(id);
    if (success) fetchInvitation();
  };

  if (loading || !invitation) {
    return (
      <Layout title="...">
        <div className="flex items-center justify-center h-64">
          <div className="flex gap-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
          </div>
        </div>
      </Layout>
    );
  }

  const statusBadge = {
    'ACTIVE': { label: '🟢 منشورة', color: 'bg-green-100 text-green-700 border-green-200' },
    'DRAFT': { label: '🟡 مسودة', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
    'EXPIRED': { label: '⚫ منتهية', color: 'bg-gray-100 text-gray-700 border-gray-200' },
    'DELETED': { label: '🔴 محذوفة', color: 'bg-red-100 text-red-700 border-red-200' },
  }[invitation.status] || { label: '🟡 مسودة', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' };

  const stats = invitation.stats || {};

  return (
    <Layout title={`دعوة: ${invitation.title}`}>
      {/* Back & Header */}
      <div className="mb-6">
        <Link 
          to="/invitations" 
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
        >
          <ArrowRight size={20} />
          العودة للدعوات
        </Link>

        <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 p-8 rounded-2xl text-white shadow-xl relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative z-10">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <Mail size={32} />
                  <h1 className="text-3xl font-bold">{invitation.title}</h1>
                </div>
                <span className={`inline-block px-4 py-1.5 rounded-lg font-semibold border-2 text-sm ${statusBadge.color}`}>
                  {statusBadge.label}
                </span>
              </div>
              
              <div className="flex gap-2">
                <button
                  onClick={() => navigate(`/invitations/${id}/edit`)}
                  className="bg-white text-purple-600 px-4 py-2 rounded-lg font-semibold hover:shadow-lg flex items-center gap-2"
                >
                  <Edit size={18} />
                  تعديل
                </button>
                <button
                  onClick={handleTogglePublish}
                  className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg font-semibold hover:bg-white/30 flex items-center gap-2"
                >
                  {invitation.status === 'ACTIVE' ? 'إلغاء النشر' : 'نشر'}
                </button>
                <button
                  onClick={handleDelete}
                  className="bg-red-500/80 backdrop-blur-sm px-4 py-2 rounded-lg font-semibold hover:bg-red-600 flex items-center gap-2"
                >
                  <Trash2 size={18} />
                  حذف
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">معلومات الدعوة</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Users className="text-blue-600" size={20} />
                </div>
                <div>
                  <p className="text-xs text-gray-500">صاحب الدعوة</p>
                  <p className="font-semibold text-gray-800">{invitation.owner_name}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                  <Calendar className="text-purple-600" size={20} />
                </div>
                <div>
                  <p className="text-xs text-gray-500">التاريخ</p>
                  <p className="font-semibold text-gray-800">
                    {new Date(invitation.event_date).toLocaleDateString('ar-SA', {
                      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                    })}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                  <Clock className="text-green-600" size={20} />
                </div>
                <div>
                  <p className="text-xs text-gray-500">الوقت</p>
                  <p className="font-semibold text-gray-800">
                    {new Date(invitation.event_date).toLocaleTimeString('ar-SA', {
                      hour: '2-digit', minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                  <MapPin className="text-orange-600" size={20} />
                </div>
                <div>
                  <p className="text-xs text-gray-500">المكان</p>
                  <p className="font-semibold text-gray-800">{invitation.location || 'غير محدد'}</p>
                </div>
              </div>
            </div>

            {invitation.description && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-100">
                <p className="text-sm text-gray-600 mb-1 font-semibold">📝 الوصف:</p>
                <p className="text-gray-800 whitespace-pre-wrap">{invitation.description}</p>
              </div>
            )}

            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500 mb-1">🔗 الرابط المختصر:</p>
              <div className="flex items-center gap-2">
                <code className="text-sm text-blue-600 font-mono flex-1">
                  invitory.me/{invitation.slug}
                </code>
                <button className="p-2 hover:bg-white rounded-lg">
                  <Share2 size={16} className="text-gray-600" />
                </button>
                <button className="p-2 hover:bg-white rounded-lg">
                  <ExternalLink size={16} className="text-gray-600" />
                </button>
              </div>
            </div>
          </div>

          {/* Guests Preview */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <Users className="text-purple-500" size={20} />
                المدعوون ({stats.total_guests || 0})
              </h3>
              <Link 
                to={`/invitations/${id}/guests`}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                عرض الكل ←
              </Link>
            </div>
            
            {invitation.recent_guests && invitation.recent_guests.length > 0 ? (
              <div className="space-y-2">
                {invitation.recent_guests.slice(0, 5).map((guest) => (
                  <div key={guest.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                        {guest.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{guest.name}</p>
                        <p className="text-xs text-gray-500">{guest.phone || guest.email || '—'}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      guest.status === 'ACCEPTED' ? 'bg-green-100 text-green-700' :
                      guest.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {guest.status_display}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-8">لا يوجد مدعوون بعد</p>
            )}
          </div>

          {/* Audit Logs */}
          {invitation.recent_audit_logs && invitation.recent_audit_logs.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Eye className="text-orange-500" size={20} />
                سجل النشاط
              </h3>
              <div className="space-y-3">
                {invitation.recent_audit_logs.map((log) => (
                  <div key={log.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <TrendingUp size={14} className="text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800">
                        {log.action} - {log.target_str}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(log.timestamp).toLocaleString('ar-SA')}
                        {log.actor_name && ` • بواسطة ${log.actor_name}`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Stats */}
        <div className="lg:col-span-1 space-y-6">
          {/* RSVP Stats */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-24">
            <h3 className="text-lg font-bold text-gray-800 mb-4">📊 إحصائيات الحضور</h3>
            
            <div className="space-y-4">
              <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="text-green-600" size={20} />
                    <span className="font-semibold text-gray-800">سيحضر</span>
                  </div>
                  <span className="text-2xl font-bold text-green-600">{stats.accepted || 0}</span>
                </div>
                <div className="h-2 bg-white rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-green-500 to-emerald-600"
                    style={{ width: `${stats.total_guests ? ((stats.accepted || 0) / stats.total_guests * 100) : 0}%` }}
                  ></div>
                </div>
              </div>

              <div className="p-4 bg-gradient-to-br from-red-50 to-rose-50 rounded-lg border border-red-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <XCircle className="text-red-600" size={20} />
                    <span className="font-semibold text-gray-800">لن يحضر</span>
                  </div>
                  <span className="text-2xl font-bold text-red-600">{stats.rejected || 0}</span>
                </div>
                <div className="h-2 bg-white rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-red-500 to-rose-600"
                    style={{ width: `${stats.total_guests ? ((stats.rejected || 0) / stats.total_guests * 100) : 0}%` }}
                  ></div>
                </div>
              </div>

              <div className="p-4 bg-gradient-to-br from-yellow-50 to-amber-50 rounded-lg border border-yellow-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Clock className="text-yellow-600" size={20} />
                    <span className="font-semibold text-gray-800">لم يرد</span>
                  </div>
                  <span className="text-2xl font-bold text-yellow-600">{stats.pending || 0}</span>
                </div>
                <div className="h-2 bg-white rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-yellow-500 to-amber-600"
                    style={{ width: `${stats.total_guests ? ((stats.pending || 0) / stats.total_guests * 100) : 0}%` }}
                  ></div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">إجمالي المدعوين:</span>
                  <span className="text-xl font-bold text-gray-800">{stats.total_guests || 0}</span>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-gray-600">المشاهدات:</span>
                  <span className="text-xl font-bold text-blue-600">{stats.views || 0}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2">
              <Link
                to={`/invitations/${id}/guests`}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-medium hover:shadow-lg"
              >
                <Users size={18} />
                إدارة المدعوين
              </Link>
              <button className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg font-medium hover:bg-gray-50">
                <Download size={18} />
                تصدير البيانات
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default InvitationDetails;