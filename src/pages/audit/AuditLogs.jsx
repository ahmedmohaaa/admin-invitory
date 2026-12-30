import { useState, useEffect } from 'react';
import { Shield, Search, Calendar, User, Clock } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { useAuditLogs } from '../../hooks/useAuditLogs';

const AuditLogs = () => {
  const { logs, loading, pagination, fetchLogs } = useAuditLogs();
  const [search, setSearch] = useState('');
  const [userFilter, setUserFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleSearch = () => {
    const filters = {};
    if (search) filters.search = search;
    if (userFilter) filters.user = userFilter;
    if (dateFrom) filters.created_after = dateFrom;
    if (dateTo) filters.created_before = dateTo;
    fetchLogs(1, filters);
  };

  const handleReset = () => {
    setSearch('');
    setUserFilter('');
    setDateFrom('');
    setDateTo('');
    fetchLogs(1);
  };

  const formatAction = (action) => {
    // تلوين الكلمات المفتاحية
    const keywords = {
      'أنشأ': 'bg-green-100 text-green-700',
      'عدّل': 'bg-blue-100 text-blue-700',
      'حذف': 'bg-red-100 text-red-700',
      'غيّر': 'bg-orange-100 text-orange-700',
      'رد': 'bg-purple-100 text-purple-700',
      'نفّذ': 'bg-yellow-100 text-yellow-700',
    };

    let formatted = action;
    Object.keys(keywords).forEach(keyword => {
      if (action.includes(keyword)) {
        formatted = action.replace(keyword, `<span class="px-2 py-0.5 rounded ${keywords[keyword]}">${keyword}</span>`);
      }
    });

    return formatted;
  };

  return (
    <Layout title="سجل التدقيق">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
            <Shield className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">سجل التدقيق</h1>
            <p className="text-sm text-gray-500">متابعة جميع العمليات التي تمت في النظام</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative md:col-span-2">
            <Search className="absolute right-3 top-3 text-gray-400" size={18} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="🔍 بحث في العمليات..."
              className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">من تاريخ</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">إلى تاريخ</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            onClick={handleSearch}
            className="px-6 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 md:col-span-4"
          >
            تطبيق الفلاتر
          </button>
          <button
            onClick={handleReset}
            className="px-6 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 md:col-span-4"
          >
            إعادة تعيين
          </button>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center">
            <Shield className="mx-auto text-gray-300 mb-4" size={64} />
            <p className="text-gray-500">لا توجد سجلات تدقيق</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">المستخدم</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">العملية</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">التاريخ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                            {log.user_name?.charAt(0).toUpperCase() || 'N'}
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">{log.user_name || 'النظام'}</p>
                            <p className="text-xs text-gray-500">{log.user_email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p 
                          className="text-gray-800"
                          dangerouslySetInnerHTML={{ __html: formatAction(log.action) }}
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Clock size={14} />
                          <span>{new Date(log.created_at).toLocaleString('ar-SA')}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.total_pages > 1 && (
              <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  صفحة {pagination.current_page} من {pagination.total_pages} • إجمالي {pagination.count} سجل
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => fetchLogs(pagination.current_page - 1)}
                    disabled={!pagination.previous}
                    className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                  >
                    السابق
                  </button>
                  <button
                    onClick={() => fetchLogs(pagination.current_page + 1)}
                    disabled={!pagination.next}
                    className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                  >
                    التالي
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
};

export default AuditLogs;