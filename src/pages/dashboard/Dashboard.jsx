import { Users, Mail, CreditCard, TrendingUp, RefreshCw } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { useDashboard } from '../../hooks/useDashboard';

const StatCard = ({ title, value, icon: Icon, color, trend, loading }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
    <div className="flex items-center justify-between mb-4">
      <div className={`p-3 rounded-lg ${color} ${loading ? 'animate-pulse' : ''}`}>
        <Icon size={24} className="text-white" />
      </div>
      {trend && !loading && (
        <span className="text-sm font-medium text-green-500 flex items-center gap-1">
          <TrendingUp size={14} />
          {trend}
        </span>
      )}
    </div>
    <h3 className="text-gray-500 text-sm font-medium mb-1">{title}</h3>
    <p className="text-2xl font-bold text-gray-800">
      {loading ? (
        <span className="inline-block w-20 h-8 bg-gray-200 rounded animate-pulse"></span>
      ) : (
        value
      )}
    </p>
  </div>
);

const Dashboard = () => {
  const { stats, loading, refetch } = useDashboard();

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('ar-SA').format(num);
  };

  const statsCards = [
    { 
      title: 'إجمالي المستخدمين', 
      value: formatNumber(stats.total_users), 
      icon: Users, 
      color: 'bg-gradient-to-br from-blue-500 to-blue-600',
      trend: '+12%'
    },
    { 
      title: 'الدعوات النشطة', 
      value: formatNumber(stats.total_invitations), 
      icon: Mail, 
      color: 'bg-gradient-to-br from-purple-500 to-purple-600',
      trend: '+5%'
    },
    { 
      title: 'الإيرادات الشهرية', 
      value: formatCurrency(stats.total_revenue), 
      icon: CreditCard, 
      color: 'bg-gradient-to-br from-green-500 to-green-600',
      trend: '+18%'
    },
    { 
      title: 'القوالب النشطة', 
      value: formatNumber(stats.active_templates_count), 
      icon: TrendingUp, 
      color: 'bg-gradient-to-br from-orange-500 to-orange-600',
      trend: '+8%'
    },
  ];

  return (
    <Layout title="لوحة التحكم">
      {/* Header with Refresh Button */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">نظرة عامة</h1>
          <p className="text-sm text-gray-500 mt-1">مرحباً بك في لوحة التحكم</p>
        </div>
        <button
          onClick={refetch}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          <span className="text-sm font-medium">تحديث</span>
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statsCards.map((stat, index) => (
          <StatCard key={index} {...stat} loading={loading} />
        ))}
      </div>

      {/* Charts & Recent Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-800">نظرة عامة على الإيرادات</h3>
            <select className="text-sm border border-gray-200 rounded-lg px-3 py-1.5">
              <option>آخر 7 أيام</option>
              <option>آخر 30 يوم</option>
              <option>آخر 90 يوم</option>
            </select>
          </div>
          
          {loading ? (
            <div className="h-64 flex items-center justify-center">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
              </div>
            </div>
          ) : (
            <div className="h-64 flex items-end justify-between gap-2 px-4">
              {stats.revenue_chart.map((item, index) => {
                const maxRevenue = Math.max(...stats.revenue_chart.map(r => r.revenue), 1);
                const height = (item.revenue / maxRevenue) * 100;
                
                return (
                  <div key={index} className="flex-1 flex flex-col items-center gap-2 group">
                    <div className="w-full flex flex-col items-center gap-2">
                      <div className="text-xs text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity">
                        ${item.revenue.toFixed(0)}
                      </div>
                      <div 
                        className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-lg transition-all duration-500 hover:from-blue-600 hover:to-blue-500"
                        style={{ height: `${height}%`, minHeight: '4px' }}
                      ></div>
                    </div>
                    <div className="text-xs text-gray-400">
                      {new Date(item.date).toLocaleDateString('ar-SA', { weekday: 'short' })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top Templates */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">أكثر القوالب استخداماً</h3>
          
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-200 rounded-lg animate-pulse"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded animate-pulse mb-2"></div>
                    <div className="h-3 bg-gray-100 rounded animate-pulse"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {stats.top_templates.slice(0, 5).map((template, index) => (
                <div key={template.id} className="flex items-center gap-3 pb-3 border-b border-gray-50 last:border-0">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-100 to-purple-50 flex items-center justify-center font-bold text-purple-600">
                    #{index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800">{template.name}</p>
                    <p className="text-xs text-gray-500">{template.usage_count} استخدام</p>
                  </div>
                  <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-purple-500 to-purple-600 rounded-full"
                      style={{ 
                        width: `${(template.usage_count / Math.max(...stats.top_templates.map(t => t.usage_count), 1)) * 100}%` 
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;