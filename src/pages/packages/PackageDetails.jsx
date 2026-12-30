import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowRight, CreditCard, Edit, Trash2, Star, Users, Zap, 
  Calendar, DollarSign, Check, ToggleLeft, ToggleRight, Crown
} from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { usePackages } from '../../hooks/usePackages';
import api from '../../services/api';

const PackageDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { deletePackage, toggleActive, toggleFeatured } = usePackages();
  
  const [pkg, setPkg] = useState(null);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPackage();
    fetchSubscriptions();
  }, [id]);

  const fetchPackage = async () => {
    try {
      const response = await api.get(`/packages/${id}/`);
      setPkg(response.data);
    } catch (error) {
      console.error('Fetch package error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubscriptions = async () => {
    try {
      const response = await api.get(`/subscriptions/?package=${id}&page_size=10`);
      setSubscriptions(response.data.results || []);
    } catch (error) {
      console.error('Fetch subscriptions error:', error);
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`هل أنت متأكد من حذف الباقة "${pkg?.name}"؟`)) {
      const success = await deletePackage(id);
      if (success) navigate('/packages');
    }
  };

  if (loading || !pkg) {
    return (
      <Layout title="...">
        <div className="flex justify-center h-64 items-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title={`باقة: ${pkg.name}`}>
      <Link to="/packages" className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6">
        <ArrowRight size={20} />
        العودة للباقات
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header Card */}
          <div className={`p-8 rounded-2xl text-white shadow-xl ${pkg.is_featured ? 'bg-gradient-to-br from-purple-600 to-pink-600' : 'bg-gradient-to-br from-blue-600 to-indigo-700'}`}>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-4xl font-bold">{pkg.name}</h1>
                  {pkg.is_featured && (
                    <span className="bg-yellow-400 text-yellow-900 px-3 py-1 text-sm font-bold rounded-full flex items-center gap-1">
                      <Crown size={14} /> مميزة
                    </span>
                  )}
                </div>
                <p className="text-white/80 mb-4">{pkg.description || 'بدون وصف'}</p>
                <div className="flex items-end gap-2">
                  <span className="text-5xl font-bold">{pkg.price}</span>
                  <span className="text-white/80 mb-2">{pkg.currency} / {pkg.duration_days} يوم</span>
                </div>
              </div>
              <span className={`px-3 py-1 text-sm font-bold rounded-full ${pkg.is_active ? 'bg-green-500' : 'bg-gray-500'}`}>
                {pkg.is_active ? '🟢 نشطة' : '⚫ معطلة'}
              </span>
            </div>
          </div>

          {/* Limits */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
              <Zap className="mx-auto text-blue-500 mb-2" size={28} />
              <p className="text-3xl font-bold text-gray-800">{pkg.max_invitations}</p>
              <p className="text-sm text-gray-500 mt-1">دعوة</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
              <Users className="mx-auto text-purple-500 mb-2" size={28} />
              <p className="text-3xl font-bold text-gray-800">{pkg.max_guests_per_invitation}</p>
              <p className="text-sm text-gray-500 mt-1">مدعو / دعوة</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
              <Calendar className="mx-auto text-green-500 mb-2" size={28} />
              <p className="text-3xl font-bold text-gray-800">{pkg.duration_days}</p>
              <p className="text-sm text-gray-500 mt-1">يوم مدة الباقة</p>
            </div>
          </div>

          {/* Features */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">✨ المميزات</h3>
            {pkg.features.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {pkg.features.map((pf) => (
                  <div key={pf.id} className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-100">
                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                      <Check size={14} className="text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">{pf.feature.name}</p>
                      {pf.feature.description && (
                        <p className="text-xs text-gray-500">{pf.feature.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-6">لا توجد مميزات</p>
            )}
          </div>

          {/* Subscribers */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-800">👥 آخر المشتركين</h3>
              <Link to={`/subscriptions?package=${id}`} className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                عرض الكل ←
              </Link>
            </div>
            {subscriptions.length > 0 ? (
              <div className="space-y-2">
                {subscriptions.map((sub) => (
                  <div key={sub.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                        {sub.user_name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{sub.user_name}</p>
                        <p className="text-xs text-gray-500">{sub.user_email}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                      sub.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                      sub.status === 'EXPIRED' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {sub.status_display}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-6">لا يوجد مشتركون بعد</p>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Stats */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-sm font-bold text-gray-800 mb-4">📊 الإحصائيات</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <span className="text-sm text-gray-700">المشتركون النشطون</span>
                <span className="font-bold text-blue-600">{pkg.active_subscribers}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <span className="text-sm text-gray-700">الإيرادات</span>
                <span className="font-bold text-green-600">{pkg.total_revenue?.toLocaleString()} {pkg.currency}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <span className="text-sm text-gray-700">الدعوات المنشأة</span>
                <span className="font-bold text-purple-600">{pkg.total_invitations_created}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-2">
            <h3 className="text-sm font-bold text-gray-800 mb-4">⚡ الإجراءات</h3>
            <button onClick={() => navigate(`/packages/${id}/edit`)}
              className="w-full flex items-center gap-3 p-3 bg-blue-50 rounded-lg hover:bg-blue-100 text-blue-700">
              <Edit size={18} /> <span className="text-sm font-medium">تعديل الباقة</span>
            </button>
            <button onClick={async () => { await toggleActive(id); fetchPackage(); }}
              className="w-full flex items-center gap-3 p-3 bg-orange-50 rounded-lg hover:bg-orange-100 text-orange-700">
              {pkg.is_active ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
              <span className="text-sm font-medium">{pkg.is_active ? 'تعطيل الباقة' : 'تفعيل الباقة'}</span>
            </button>
            <button onClick={async () => { await toggleFeatured(id); fetchPackage(); }}
              className="w-full flex items-center gap-3 p-3 bg-yellow-50 rounded-lg hover:bg-yellow-100 text-yellow-700">
              <Star size={18} fill={pkg.is_featured ? 'currentColor' : 'none'} />
              <span className="text-sm font-medium">{pkg.is_featured ? 'إزالة من المميزة' : 'إضافة للمميزة'}</span>
            </button>
            <button onClick={handleDelete}
              className="w-full flex items-center gap-3 p-3 bg-red-50 rounded-lg hover:bg-red-100 text-red-700">
              <Trash2 size={18} /> <span className="text-sm font-medium">حذف الباقة</span>
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default PackageDetails;