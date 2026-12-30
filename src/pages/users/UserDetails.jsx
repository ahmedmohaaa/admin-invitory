import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowRight, 
  Mail, 
  Phone, 
  Calendar, 
  Package, 
  Users, 
  Trash2, 
  ToggleLeft, 
  ToggleRight,
  Eye,
  CreditCard
} from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { useUser } from '../../hooks/useUser';
import { useUsers } from '../../hooks/useUsers';

const UserDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, loading } = useUser(id);
  const { deleteUser, toggleUserStatus } = useUsers();

  const handleDelete = async () => {
    if (window.confirm(`هل أنت متأكد من حذف المستخدم "${user?.username}"؟`)) {
      const success = await deleteUser(id);
      if (success) navigate('/users');
    }
  };

  const handleToggleStatus = async () => {
    await toggleUserStatus(id);
  };

  if (loading) {
    return (
      <Layout title="تفاصيل المستخدم">
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!user) {
    return (
      <Layout title="تفاصيل المستخدم">
        <div className="text-center py-12">
          <p className="text-gray-500">المستخدم غير موجود</p>
        </div>
      </Layout>
    );
  }

  const getRoleBadge = (role) => {
    const badges = {
      'ADMIN': { label: 'مدير', color: 'bg-red-100 text-red-700' },
      'HALL_OWNER': { label: 'صاحب قاعة', color: 'bg-purple-100 text-purple-700' },
      'REGULAR_USER': { label: 'مستخدم عادي', color: 'bg-blue-100 text-blue-700' },
    };
    return badges[role] || { label: role, color: 'bg-gray-100 text-gray-700' };
  };

  const badge = getRoleBadge(user.role);

  return (
    <Layout title="تفاصيل المستخدم">
      {/* Back Button */}
      <button
        onClick={() => navigate('/users')}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6"
      >
        <ArrowRight size={20} />
        <span>العودة لقائمة المستخدمين</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Info Card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            {/* Avatar */}
            <div className="text-center mb-6">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4">
                {user.username?.charAt(0).toUpperCase()}
              </div>
              <h2 className="text-xl font-bold text-gray-800">{user.username}</h2>
              <span className={`inline-block mt-2 px-3 py-1 text-xs font-semibold rounded-full ${badge.color}`}>
                {badge.label}
              </span>
            </div>

            {/* Contact Info */}
            <div className="space-y-4 pb-6 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <Mail className="text-gray-400" size={18} />
                <div>
                  <p className="text-xs text-gray-500">البريد الإلكتروني</p>
                  <p className="text-sm font-medium text-gray-800">{user.email}</p>
                </div>
              </div>
              {user.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="text-gray-400" size={18} />
                  <div>
                    <p className="text-xs text-gray-500">رقم الهاتف</p>
                    <p className="text-sm font-medium text-gray-800">{user.phone}</p>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-3">
                <Calendar className="text-gray-400" size={18} />
                <div>
                  <p className="text-xs text-gray-500">تاريخ التسجيل</p>
                  <p className="text-sm font-medium text-gray-800">
                    {new Date(user.created_at).toLocaleDateString('ar-SA')}
                  </p>
                </div>
              </div>
            </div>

            {/* Status */}
            <div className="py-4">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-gray-600">الحالة</span>
                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                  user.is_active 
                    ? 'bg-green-100 text-green-700' 
                    : 'bg-red-100 text-red-700'
                }`}>
                  {user.is_active ? 'نشط' : 'معطل'}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3 pt-4 border-t border-gray-100">
              <button
                onClick={handleToggleStatus}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {user.is_active ? (
                  <>
                    <ToggleRight size={18} className="text-orange-600" />
                    <span>تعطيل الحساب</span>
                  </>
                ) : (
                  <>
                    <ToggleLeft size={18} className="text-green-600" />
                    <span>تفعيل الحساب</span>
                  </>
                )}
              </button>
              <button
                onClick={handleDelete}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
              >
                <Trash2 size={18} />
                <span>حذف المستخدم</span>
              </button>
            </div>
          </div>
        </div>

        {/* Details & Activity */}
        <div className="lg:col-span-2 space-y-6">
          {/* Package Info */}
          {user.package_details && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Package className="text-purple-500" size={20} />
                الباقة المشتركة
              </h3>
              <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-bold text-gray-800">{user.package_details.name}</h4>
                  <span className="text-sm text-gray-500">
                    تنتهي في: {new Date(user.package_details.expiry_date).toLocaleDateString('ar-SA')}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">الحد الأقصى للدعوات</p>
                    <p className="font-semibold text-gray-800">{user.package_details.max_invitations}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Recent Invitations */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Mail className="text-blue-500" size={20} />
              آخر الدعوات ({user.invitations?.length || 0})
            </h3>
            {user.invitations && user.invitations.length > 0 ? (
              <div className="space-y-3">
                {user.invitations.map((invitation) => (
                  <div
                    key={invitation.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">{invitation.title}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <span>القالب: {invitation.template_name || 'غير محدد'}</span>
                        <span>الضيوف: {invitation.guest_count}</span>
                        <span>المؤكدين: {invitation.rsvp_count}</span>
                      </div>
                    </div>
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                      invitation.status === 'ACTIVE'
                        ? 'bg-green-100 text-green-700'
                        : invitation.status === 'EXPIRED'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {invitation.status_display}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-8">لا توجد دعوات</p>
            )}
          </div>

          {/* Recent Activity (Audit Logs) */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Eye className="text-orange-500" size={20} />
              آخر النشاطات
            </h3>
            {user.recent_audit_logs && user.recent_audit_logs.length > 0 ? (
              <div className="space-y-3">
                {user.recent_audit_logs.map((log) => (
                  <div key={log.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <CreditCard size={14} className="text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800">{log.action}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(log.timestamp).toLocaleString('ar-SA')}
                      </p>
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

export default UserDetails;