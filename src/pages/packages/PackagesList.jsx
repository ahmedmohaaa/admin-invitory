import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  CreditCard, Plus, Search, Eye, Edit, Trash2, Star, 
  Users, Zap, Calendar, TrendingUp, Crown, DollarSign,
  ToggleLeft, ToggleRight
} from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { usePackages } from '../../hooks/usePackages';

const PackagesList = () => {
  const navigate = useNavigate();
  const { 
    packages, loading, stats, pagination,
    fetchPackages, fetchStats, deletePackage, toggleActive, toggleFeatured
  } = usePackages();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    fetchPackages();
    fetchStats();
  }, []);

  const handleSearch = () => {
    fetchPackages(1, { search: searchTerm, is_active: statusFilter });
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`هل أنت متأكد من حذف الباقة "${name}"؟`)) {
      const success = await deletePackage(id);
      if (success) {
        fetchPackages(pagination.current_page);
        fetchStats();
      }
    }
  };

  const handleToggle = async (id) => {
    const success = await toggleActive(id);
    if (success) {
      fetchPackages(pagination.current_page);
      fetchStats();
    }
  };

  const handleFeatured = async (id) => {
    const success = await toggleFeatured(id);
    if (success) fetchPackages(pagination.current_page);
  };

  const statCards = stats ? [
    { label: 'إجمالي الباقات', value: stats.total, icon: CreditCard, color: 'from-blue-500 to-indigo-600' },
    { label: 'باقات نشطة', value: stats.active, icon: Zap, color: 'from-green-500 to-emerald-600' },
    { label: 'اشتراكات نشطة', value: stats.active_subscriptions, icon: Users, color: 'from-purple-500 to-pink-600' },
    { label: 'إجمالي الإيرادات', value: `${stats.total_revenue?.toLocaleString()} ج`, icon: DollarSign, color: 'from-orange-500 to-amber-600' },
  ] : [];

  return (
    <Layout title="إدارة الباقات">
      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {statCards.map((stat, i) => (
            <div key={i} className={`bg-gradient-to-br ${stat.color} p-6 rounded-xl shadow-lg text-white`}>
              <div className="flex items-center justify-between mb-2">
                <stat.icon size={24} className="opacity-80" />
                <TrendingUp size={16} className="opacity-60" />
              </div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-sm opacity-90 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Search & Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute right-3 top-3 text-gray-400" size={18} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="🔍 بحث باسم الباقة..."
              className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-lg"
          >
            <option value="">كل الحالات</option>
            <option value="true">🟢 نشطة</option>
            <option value="false">⚫ معطلة</option>
          </select>
          <button onClick={handleSearch} className="px-6 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
            تصفية
          </button>
          <button
            onClick={() => navigate('/packages/add')}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-lg"
          >
            <Plus size={18} />
            إضافة باقة
          </button>
        </div>
      </div>

      {/* Packages Grid */}
      {loading ? (
        <div className="bg-white rounded-xl p-12 flex justify-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {packages.map((pkg) => (
            <div key={pkg.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 group">
              {/* Header */}
              <div className={`p-6 text-white relative ${pkg.is_featured ? 'bg-gradient-to-br from-purple-600 to-pink-600' : 'bg-gradient-to-br from-blue-600 to-indigo-700'}`}>
                {pkg.is_featured && (
                  <span className="absolute top-4 left-4 bg-yellow-400 text-yellow-900 px-2 py-1 text-xs font-bold rounded-full flex items-center gap-1">
                    <Crown size={12} />
                    مميزة
                  </span>
                )}
                <h3 className="text-2xl font-bold mb-1">{pkg.name}</h3>
                <div className="flex items-end gap-2 mt-3">
                  <span className="text-4xl font-bold">{pkg.price}</span>
                  <span className="text-white/80 mb-1">{pkg.currency} / {pkg.duration_days} يوم</span>
                </div>
              </div>

              {/* Body */}
              <div className="p-6 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 flex items-center gap-2">
                    <Zap size={16} className="text-blue-500" />
                    الدعوات
                  </span>
                  <span className="font-bold text-gray-800">{pkg.max_invitations}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 flex items-center gap-2">
                    <Users size={16} className="text-purple-500" />
                    المدعوين / دعوة
                  </span>
                  <span className="font-bold text-gray-800">{pkg.max_guests_per_invitation}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 flex items-center gap-2">
                    <Star size={16} className="text-yellow-500" />
                    المميزات
                  </span>
                  <span className="font-bold text-gray-800">{pkg.features_count}</span>
                </div>
                <div className="flex items-center justify-between text-sm pt-3 border-t border-gray-100">
                  <span className="text-gray-600">المشتركون النشطون</span>
                  <span className="font-bold text-green-600">{pkg.active_subscribers}</span>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="px-6 py-4 bg-gray-50 flex items-center justify-between">
                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                  pkg.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'
                }`}>
                  {pkg.is_active ? '🟢 نشطة' : '⚫ معطلة'}
                </span>
                <div className="flex gap-1">
                  <button onClick={() => navigate(`/packages/${pkg.id}`)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg" title="عرض">
                    <Eye size={16} />
                  </button>
                  <button onClick={() => navigate(`/packages/${pkg.id}/edit`)} className="p-2 text-green-600 hover:bg-green-50 rounded-lg" title="تعديل">
                    <Edit size={16} />
                  </button>
                  <button onClick={() => handleFeatured(pkg.id)} className={`p-2 rounded-lg ${pkg.is_featured ? 'text-yellow-500 bg-yellow-50' : 'text-gray-400 hover:bg-yellow-50 hover:text-yellow-500'}`} title="تمييز">
                    <Star size={16} fill={pkg.is_featured ? 'currentColor' : 'none'} />
                  </button>
                  <button onClick={() => handleToggle(pkg.id)} className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg" title="تفعيل/تعطيل">
                    {pkg.is_active ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                  </button>
                  <button onClick={() => handleDelete(pkg.id, pkg.name)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg" title="حذف">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
};

export default PackagesList;