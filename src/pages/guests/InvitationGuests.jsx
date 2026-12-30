// src/pages/guests/InvitationGuests.jsx
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowRight, Users, CheckCircle, XCircle, Clock, Plus, 
  Download, Send, Bell, Calendar, Eye, Edit, Trash2
} from 'lucide-react';
import Layout from '../../components/layout/Layout';
import GuestModal from '../../components/guests/GuestModal';
import { useGuests } from '../../hooks/useGuests';
import api from '../../services/api';

const InvitationGuests = () => {
  const { invitationId } = useParams();
  const { 
    guests, loading, pagination,
    fetchGuests, createGuest, updateGuest, deleteGuest, exportCSV, sendReminder
  } = useGuests();
  
  const [invitation, setInvitation] = useState(null);
  const [stats, setStats] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState(null);

  useEffect(() => {
    fetchInvitation();
    fetchGuests(1, { invitation: invitationId });
    fetchStats();
  }, [invitationId]);

  const fetchInvitation = async () => {
    try {
      const response = await api.get(`/invitations/${invitationId}/`);
      setInvitation(response.data);
    } catch (error) {
      console.error('Fetch invitation error:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get(`/guests/invitation/${invitationId}/stats/`);
      setStats(response.data);
    } catch (error) {
      console.error('Fetch stats error:', error);
    }
  };

  const handleSave = async (data, id) => {
    const success = id ? await updateGuest(id, data) : await createGuest(data);
    if (success) {
      fetchGuests(pagination.current_page, { invitation: invitationId });
      fetchStats();
    }
    return success;
  };

  const handleSendReminder = async () => {
    if (window.confirm('هل تريد إرسال تذكير لجميع المدعوين الذين لم يردوا؟')) {
      await sendReminder([invitationId], 'PENDING');
    }
  };

  const statusCards = [
    { label: 'سيحضر', value: stats.accepted_count, icon: CheckCircle, color: 'from-green-500 to-emerald-600', bg: 'bg-green-50' },
    { label: 'لن يحضر', value: stats.rejected_count, icon: XCircle, color: 'from-red-500 to-rose-600', bg: 'bg-red-50' },
    { label: 'لم يرد', value: stats.pending_count, icon: Clock, color: 'from-yellow-500 to-amber-600', bg: 'bg-yellow-50' },
  ];

  if (!invitation) {
    return <Layout title="...">جاري التحميل</Layout>;
  }

  return (
    <Layout title={`مدعوو: ${invitation.title}`}>
      {/* Back & Header */}
      <div className="mb-6">
        <Link 
          to="/invitations" 
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
        >
          <ArrowRight size={20} />
          العودة للدعوات
        </Link>

        <div className="bg-gradient-to-r from-purple-500 to-pink-600 p-8 rounded-2xl text-white shadow-xl">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold mb-2">📩 {invitation.title}</h1>
              <div className="flex items-center gap-4 text-white/90">
                <div className="flex items-center gap-2">
                  <Calendar size={16} />
                  {new Date(invitation.event_date).toLocaleDateString('ar-SA')}
                </div>
                <div className="flex items-center gap-2">
                  <Users size={16} />
                  {stats.total_guests || 0} مدعو
                </div>
              </div>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => { setEditingGuest(null); setIsModalOpen(true); }}
                className="bg-white text-purple-600 px-4 py-2 rounded-lg font-semibold hover:shadow-lg flex items-center gap-2"
              >
                <Plus size={18} />
                إضافة مدعو
              </button>
              <button
                onClick={handleSendReminder}
                className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg font-semibold hover:bg-white/30 flex items-center gap-2"
              >
                <Bell size={18} />
                إرسال تذكير
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {statusCards.map((card, i) => (
          <div key={i} className={`${card.bg} p-6 rounded-xl border-2 border-white shadow-sm`}>
            <div className="flex items-center justify-between mb-2">
              <card.icon className={`text-${card.color.split('-')[1]}-600`} size={28} />
              <span className="text-3xl font-bold text-gray-800">{card.value || 0}</span>
            </div>
            <p className="text-gray-600 font-medium">{card.label}</p>
            <div className="mt-3 h-2 bg-white rounded-full overflow-hidden">
              <div 
                className={`h-full bg-gradient-to-r ${card.color}`}
                style={{ width: `${stats.total_guests ? ((card.value || 0) / stats.total_guests * 100) : 0}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>

      {/* Export & Actions */}
      <div className="flex flex-wrap gap-3 mb-6">
        <button
          onClick={() => exportCSV({ invitation: invitationId })}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
        >
          <Download size={18} />
          تصدير Excel
        </button>
        <button className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600">
          <Send size={18} />
          إرسال الدعوة
        </button>
      </div>

      {/* Guests Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-right px-6 py-3 text-xs font-semibold text-gray-600 uppercase">الاسم</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold text-gray-600 uppercase">الهاتف</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold text-gray-600 uppercase">الحالة</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold text-gray-600 uppercase">آخر تحديث</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold text-gray-600 uppercase">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {guests.map((guest) => (
                  <tr key={guest.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                          {guest.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">{guest.name}</p>
                          <p className="text-xs text-gray-500">{guest.email || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{guest.phone || '—'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                        guest.status === 'ACCEPTED' ? 'bg-green-100 text-green-700' :
                        guest.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                        guest.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {guest.status_display}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(guest.created_at).toLocaleDateString('ar-SA')}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Link 
                          to={`/guests/${guest.id}`}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                        >
                          <Eye size={16} />
                        </Link>
                        <button
                          onClick={() => { setEditingGuest(guest); setIsModalOpen(true); }}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`حذف ${guest.name}؟`)) {
                              deleteGuest(guest.id).then(() => {
                                fetchGuests(pagination.current_page, { invitation: invitationId });
                                fetchStats();
                              });
                            }
                          }}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <GuestModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingGuest(null); }}
        guest={editingGuest}
        onSave={handleSave}
        invitations={[invitation]}
      />
    </Layout>
  );
};

export default InvitationGuests;