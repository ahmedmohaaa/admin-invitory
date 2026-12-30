// src/pages/invitations/DateChangeRequests.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Calendar, Clock, CheckCircle, XCircle, AlertCircle,
  Eye, Filter, TrendingUp
} from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { useDateChangeRequests } from '../../hooks/useDateChangeRequests';
import api from '../../services/api';

const DateChangeRequests = () => {
  const { 
    requests, loading, stats, pagination,
    fetchRequests, fetchStats, acceptRequest, rejectRequest
  } = useDateChangeRequests();
  
  const [activeTab, setActiveTab] = useState('PENDING');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => {
    fetchRequests(1, { status: activeTab });
    fetchStats();
  }, [activeTab]);

  const handleAccept = async () => {
    setReviewing(true);
    const success = await acceptRequest(selectedRequest.id, reviewNotes);
    setReviewing(false);
    if (success) {
      setSelectedRequest(null);
      setReviewNotes('');
      fetchRequests(pagination.current_page, { status: activeTab });
      fetchStats();
    }
  };

  const handleReject = async () => {
    if (!reviewNotes.trim()) {
      alert('يرجى كتابة سبب الرفض');
      return;
    }
    setReviewing(true);
    const success = await rejectRequest(selectedRequest.id, reviewNotes);
    setReviewing(false);
    if (success) {
      setSelectedRequest(null);
      setReviewNotes('');
      fetchRequests(pagination.current_page, { status: activeTab });
      fetchStats();
    }
  };

  const tabs = [
    { key: 'PENDING', label: 'قيد المراجعة', icon: Clock, color: 'yellow' },
    { key: 'ACCEPTED', label: 'مقبولة', icon: CheckCircle, color: 'green' },
    { key: 'REJECTED', label: 'مرفوضة', icon: XCircle, color: 'red' },
  ];

  const statusBadge = (status) => {
    const badges = {
      'PENDING': { label: '🟡 قيد المراجعة', color: 'bg-yellow-100 text-yellow-700' },
      'ACCEPTED': { label: '✅ مقبول', color: 'bg-green-100 text-green-700' },
      'REJECTED': { label: '❌ مرفوض', color: 'bg-red-100 text-red-700' },
    };
    return badges[status] || badges['PENDING'];
  };

  return (
    <Layout title="طلبات تغيير التاريخ">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl shadow-lg text-white">
          <Calendar size={24} className="mb-2 opacity-80" />
          <p className="text-3xl font-bold">{stats.total || 0}</p>
          <p className="text-sm opacity-90">إجمالي الطلبات</p>
        </div>
        <div className="bg-gradient-to-br from-yellow-500 to-amber-600 p-6 rounded-xl shadow-lg text-white">
          <Clock size={24} className="mb-2 opacity-80" />
          <p className="text-3xl font-bold">{stats.pending || 0}</p>
          <p className="text-sm opacity-90">قيد المراجعة</p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-6 rounded-xl shadow-lg text-white">
          <CheckCircle size={24} className="mb-2 opacity-80" />
          <p className="text-3xl font-bold">{stats.accepted || 0}</p>
          <p className="text-sm opacity-90">مقبولة</p>
        </div>
        <div className="bg-gradient-to-br from-red-500 to-rose-600 p-6 rounded-xl shadow-lg text-white">
          <XCircle size={24} className="mb-2 opacity-80" />
          <p className="text-3xl font-bold">{stats.rejected || 0}</p>
          <p className="text-sm opacity-90">مرفوضة</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-2 mb-6 flex gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all ${
              activeTab === tab.key
                ? `bg-${tab.color}-500 text-white shadow-lg`
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <tab.icon size={18} />
            {tab.label}
            <span className={`px-2 py-0.5 text-xs rounded-full ${
              activeTab === tab.key ? 'bg-white/20' : 'bg-gray-100'
            }`}>
              {stats[tab.key.toLowerCase()] || 0}
            </span>
          </button>
        ))}
      </div>

      {/* Requests List */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white rounded-xl p-12 flex justify-center">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : requests.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center">
            <Calendar className="mx-auto text-gray-300 mb-4" size={64} />
            <p className="text-gray-500">لا توجد طلبات في هذه الفئة</p>
          </div>
        ) : (
          requests.map((req) => {
            const badge = statusBadge(req.status);
            return (
              <div key={req.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-bold text-gray-800">
                        📅 {req.invitation_title}
                      </h3>
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full ${badge.color}`}>
                        {badge.label}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">
                      مقدم الطلب: <span className="font-medium text-gray-700">{req.requested_by_name}</span>
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedRequest(req)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100"
                  >
                    <Eye size={16} />
                    عرض الطلب
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">التاريخ الحالي:</p>
                    <p className="font-semibold text-gray-800">
                      {new Date(req.current_date).toLocaleDateString('ar-SA')}
                    </p>
                  </div>
                  <div className="flex items-center justify-center">
                    <TrendingUp className="text-blue-500" size={24} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">التاريخ المطلوب:</p>
                    <p className="font-semibold text-blue-600">
                      {new Date(req.requested_date).toLocaleDateString('ar-SA')}
                    </p>
                  </div>
                </div>

                <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-100">
                  <p className="text-sm text-gray-600 mb-1 font-semibold">💬 السبب:</p>
                  <p className="text-gray-800">{req.reason}</p>
                </div>

                <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
                  <span>
                    تم التقديم: {new Date(req.created_at).toLocaleString('ar-SA')}
                  </span>
                  {req.reviewed_by_name && (
                    <span>
                      روجع بواسطة: {req.reviewed_by_name}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}

        {/* Pagination */}
        {pagination.total_pages > 1 && (
          <div className="bg-white rounded-xl p-4 flex items-center justify-between">
            <p className="text-sm text-gray-600">
              صفحة {pagination.current_page} من {pagination.total_pages}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => fetchRequests(pagination.current_page - 1, { status: activeTab })}
                disabled={!pagination.previous}
                className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              >
                السابق
              </button>
              <button
                onClick={() => fetchRequests(pagination.current_page + 1, { status: activeTab })}
                disabled={!pagination.next}
                className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              >
                التالي
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Review Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">🗓️ مراجعة طلب تغيير التاريخ</h2>
                <button
                  onClick={() => { setSelectedRequest(null); setReviewNotes(''); }}
                  className="p-2 hover:bg-white/20 rounded-lg"
                >
                  <XCircle size={20} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">الدعوة</p>
                  <p className="font-bold text-gray-800">{selectedRequest.invitation_title}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">صاحب الدعوة</p>
                  <p className="font-bold text-gray-800">{selectedRequest.requested_by_name}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-red-50 rounded-lg border border-red-100">
                  <p className="text-xs text-gray-500 mb-1">التاريخ الحالي</p>
                  <p className="font-bold text-red-600">
                    {new Date(selectedRequest.current_date).toLocaleDateString('ar-SA')}
                  </p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg border border-green-100">
                  <p className="text-xs text-gray-500 mb-1">التاريخ المطلوب</p>
                  <p className="font-bold text-green-600">
                    {new Date(selectedRequest.requested_date).toLocaleDateString('ar-SA')}
                  </p>
                </div>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                <p className="text-sm text-gray-600 mb-1 font-semibold">💬 سبب التغيير:</p>
                <p className="text-gray-800">{selectedRequest.reason}</p>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg text-sm text-gray-600">
                <p>📅 تم تقديم الطلب: {new Date(selectedRequest.created_at).toLocaleString('ar-SA')}</p>
              </div>

              {selectedRequest.status === 'PENDING' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ملاحظات المراجعة {selectedRequest.status === 'PENDING' && '(مطلوبة للرفض)'}
                  </label>
                  <textarea
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    rows="3"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="اكتب ملاحظاتك هنا..."
                  />
                </div>
              )}

              {selectedRequest.status !== 'PENDING' && selectedRequest.review_notes && (
                <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-100">
                  <p className="text-sm text-gray-600 mb-1 font-semibold">📝 ملاحظات المراجعة:</p>
                  <p className="text-gray-800">{selectedRequest.review_notes}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    روجع بواسطة: {selectedRequest.reviewed_by_name} •{' '}
                    {new Date(selectedRequest.reviewed_at).toLocaleString('ar-SA')}
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            {selectedRequest.status === 'PENDING' && (
              <div className="p-6 bg-gray-50 border-t border-gray-100 flex gap-3">
                <button
                  onClick={handleAccept}
                  disabled={reviewing}
                  className="flex-1 bg-green-500 text-white py-3 rounded-lg font-semibold hover:bg-green-600 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {reviewing ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <CheckCircle size={20} />
                      قبول الطلب
                    </>
                  )}
                </button>
                <button
                  onClick={handleReject}
                  disabled={reviewing}
                  className="flex-1 bg-red-500 text-white py-3 rounded-lg font-semibold hover:bg-red-600 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {reviewing ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <XCircle size={20} />
                      رفض الطلب
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
};

export default DateChangeRequests;