import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, Search, Calendar, DollarSign, CheckCircle, 
  XCircle, Clock, X, Plus
} from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { useSubscriptions } from '../../hooks/useSubscriptions';
import { usePackages } from '../../hooks/usePackages';

const SubscriptionsList = () => {
  const { 
    subscriptions, loading, stats, pagination,
    fetchSubscriptions, fetchStats, cancelSubscription, extendSubscription
  } = useSubscriptions();
  const { packages, fetchPackages } = usePackages();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [packageFilter, setPackageFilter] = useState('');
  const [extendTarget, setExtendTarget] = useState(null);
  const [extendDays, setExtendDays] = useState(30);

  useEffect(() => {
    fetchSubscriptions();
    fetchStats();
    fetchPackages(1, { is_active: '' });
  }, []);

  const handleSearch = () => {
    fetchSubscriptions(1, {
      search: searchTerm,
      status: statusFilter,
      package: packageFilter,
    });
  };

  const handleCancel = async (id, userName) => {
    if (window.confirm(`هل أنت متأكد من إلغاء اشتراك "${userName}"؟`)) {
      const success = await cancelSubscription(id);
      if (success) {
        fetchSubscriptions(pagination.current_page);
        fetchStats();
      }
    }
  };

  const handleExtend = async () => {
    const success = await extendSubscription(extendTarget.id, extendDays);
    if (success) {
      setExtendTarget(null);
      fetchSubscriptions(pagination.current_page);
    }
  };

  const getDaysRemaining = (endDate) => {
    const diff = new Date(endDate) - new Date();
    return Math.max(0, Math.ceil(diff / 86400000));
  };

  const statusBadge = (status) => {
    const badges = {
      'ACTIVE': { label: '🟢 نشط', color: 'bg-green-100 text-green-700' },
      'EXPIRED': { label: '🔴 منتهي', color: 'bg-red-100 text-red-700' },
      'CANCELLED': { label: '⚫ ملغي', color: 'bg-gray-100 text-gray-700' },
      'SUSPENDED': { label: '🟡 معلق', color: 'bg-yellow-100 text-yellow-700' },
    };
    return badges[status] || badges['ACTIVE'];
  };

  const statCards = stats ? [
    { label: 'إجمالي الاشتراكات', value: stats.total, icon: Users, color: 'from-blue-500 to-indigo-600' },
    { label: 'نشطة', value: stats.active, icon: CheckCircle, color: 'from-green-500 to-emerald-600' },
    { label: 'منتهية', value: stats.expired, icon: XCircle, color: 'from-red-500 to-rose-600' },
    { label: 'الإيرادات', value: `${stats.total_revenue?.toLocaleString()} ج`, icon: DollarSign, color: 'from-orange-500 to-amber-600' },
  ] : [];

  return (
    <Layout title="اشتراكات المستخدمين">
      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {statCards.map((stat, i) => (
            <div key={i} className={`bg-gradient-to-br ${stat.color} p-6 rounded-xl shadow-lg text-white`}>
              <stat.icon size={24} className="mb-2 opacity-80" />
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-sm opacity-90 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute right-3 top-3 text-gray-400" size={18} />
            <input
              type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="🔍 بحث بالمستخدم أو البريد..."
              className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <select value={packageFilter} onChange={(e) => setPackageFilter(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-lg">
            <option value="">كل الباقات</option>
            {packages.map((pkg) => (
              <option key={pkg.id} value={pkg.id}>{pkg.name}</option>
            ))}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-lg">
            <option value="">كل الحالات</option>
            <option value="ACTIVE">🟢 نشط</option>
            <option value="EXPIRED">🔴 منتهي</option>
            <option value="CANCELLED">⚫ ملغي</option>
            <option value="SUSPENDED">🟡 معلق</option>
          </select>
          <button onClick={handleSearch} className="px-6 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
            تصفية
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : subscriptions.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="mx-auto text-gray-300 mb-4" size={64} />
            <p className="text-gray-500">لا توجد اشتراكات</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">المستخدم</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">الباقة</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">المبلغ</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">البداية</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">الانتهاء</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">الحالة</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {subscriptions.map((sub) => {
                    const badge = statusBadge(sub.status);
                    const daysLeft = getDaysRemaining(sub.end_date);
                    return (
                      <tr key={sub.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                              {sub.user_name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-800">{sub.user_name}</p>
                              <p className="text-xs text-gray-500">{sub.user_email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">
                            {sub.package_name_snapshot}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-semibold text-gray-800">
                          {sub.price_paid} {sub.currency}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {new Date(sub.start_date).toLocaleDateString('ar-SA')}
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-600">
                            {new Date(sub.end_date).toLocaleDateString('ar-SA')}
                            {sub.status === 'ACTIVE' && (
                              <span className={`block text-xs mt-1 ${daysLeft <= 7 ? 'text-red-500 font-bold' : 'text-gray-400'}`}>
                                {daysLeft <= 7 ? `⚠️ باقي ${daysLeft} يوم` : `باقي ${daysLeft} يوم`}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 text-xs font-semibold rounded-full ${badge.color}`}>
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            {sub.status === 'ACTIVE' && (
                              <>
                                <button
                                  onClick={() => { setExtendTarget(sub); setExtendDays(30); }}
                                  className="px-3 py-1.5 text-xs font-medium bg-green-50 text-green-700 rounded-lg hover:bg-green-100 flex items-center gap-1"
                                >
                                  <Plus size={12} /> تمديد
                                </button>
                                <button
                                  onClick={() => handleCancel(sub.id, sub.user_name)}
                                  className="px-3 py-1.5 text-xs font-medium bg-red-50 text-red-700 rounded-lg hover:bg-red-100"
                                >
                                  إلغاء
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.total_pages > 1 && (
              <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                <p className="text-sm text-gray-600">صفحة {pagination.current_page} من {pagination.total_pages}</p>
                <div className="flex gap-2">
                  <button onClick={() => fetchSubscriptions(pagination.current_page - 1)} disabled={!pagination.previous}
                    className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50">السابق</button>
                  <button onClick={() => fetchSubscriptions(pagination.current_page + 1)} disabled={!pagination.next}
                    className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50">التالي</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Extend Modal */}
      {extendTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6 text-white">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">⏳ تمديد الاشتراك</h2>
                <button onClick={() => setExtendTarget(null)} className="p-2 hover:bg-white/20 rounded-lg">
                  <X size={20} />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-gray-700">
                تمديد اشتراك <span className="font-bold">{extendTarget.user_name}</span> في باقة{' '}
                <span className="font-bold text-blue-600">{extendTarget.package_name_snapshot}</span>
              </p>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">عدد أيام التمديد</label>
                <input
                  type="number" value={extendDays} min="1"
                  onChange={(e) => setExtendDays(parseInt(e.target.value) || 1)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500"
                />
                <div className="flex gap-2 mt-3">
                  {[7, 30, 90].map((d) => (
                    <button key={d} onClick={() => setExtendDays(d)}
                      className={`px-3 py-1.5 text-xs rounded-lg border ${extendDays === d ? 'bg-green-500 text-white border-green-500' : 'border-gray-200 hover:bg-gray-50'}`}>
                      {d} يوم
                    </button>
                  ))}
                </div>
              </div>
              <button onClick={handleExtend}
                className="w-full bg-green-500 text-white py-3 rounded-lg font-semibold hover:bg-green-600 flex items-center justify-center gap-2">
                <Calendar size={18} /> تأكيد التمديد
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default SubscriptionsList;