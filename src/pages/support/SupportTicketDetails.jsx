import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowRight, User, Mail, Clock, Send, CheckCircle, Lock } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { useSupportTickets } from '../../hooks/useSupportTickets';
import api from '../../services/api';
import toast from 'react-hot-toast';

const SupportTicketDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { replyTicket, closeTicket } = useSupportTickets();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => { fetchTicket(); }, [id]);

  const fetchTicket = async () => {
    try {
      const res = await api.get(`/support-tickets/${id}/`);
      setTicket(res.data);
    } catch (e) { toast.error('فشل في جلب التذكرة'); }
    finally { setLoading(false); }
  };

  const handleReply = async () => {
    if (!reply.trim()) return toast.error('اكتب الرد أولاً');
    setSending(true);
    const success = await replyTicket(id, reply);
    setSending(false);
    if (success) { setReply(''); fetchTicket(); }
  };

  const handleClose = async () => {
    if (!window.confirm('إغلاق هذه التذكرة؟')) return;
    const success = await closeTicket(id);
    if (success) fetchTicket();
  };

  if (loading || !ticket) {
    return <Layout title="..."><div className="flex justify-center h-64 items-center"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div></div></Layout>;
  }

  const statusColors = {
    NEW: 'bg-blue-500',
    REPLIED: 'bg-green-500',
    CLOSED: 'bg-gray-500',
  };

  const priorityColors = {
    LOW: 'bg-gray-400',
    MEDIUM: 'bg-blue-500',
    HIGH: 'bg-orange-500',
    URGENT: 'bg-red-500',
  };

  return (
    <Layout title={`تذكرة: ${ticket.subject}`}>
      <Link to="/support-tickets" className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6">
        <ArrowRight size={20} /> العودة للتذاكر
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <div className={`p-6 rounded-2xl text-white shadow-xl ${statusColors[ticket.status] || 'bg-blue-500'}`}>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-2xl font-bold">{ticket.subject}</h1>
                  <span className={`px-3 py-1 text-xs font-bold rounded-full ${priorityColors[ticket.priority]} text-white`}>
                    {ticket.priority_display}
                  </span>
                </div>
                <p className="text-white/80 text-sm">من: {ticket.user_name} • {ticket.user_email}</p>
              </div>
              <span className="px-3 py-1.5 bg-white/20 backdrop-blur rounded-lg text-sm font-semibold">
                {ticket.status_display}
              </span>
            </div>
          </div>

          {/* User Message */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                {ticket.user_name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-gray-800">{ticket.user_name}</p>
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <Clock size={12} /> {new Date(ticket.created_at).toLocaleString('ar-SA')}
                </p>
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4 border-r-4 border-blue-500">
              <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">{ticket.message}</p>
            </div>
          </div>

          {/* Admin Reply */}
          {ticket.admin_reply && (
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white font-bold">
                  {ticket.replied_by_name?.charAt(0).toUpperCase() || 'A'}
                </div>
                <div>
                  <p className="font-semibold text-gray-800">{ticket.replied_by_name || 'الأدمن'}</p>
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    <CheckCircle size={12} /> {ticket.replied_at ? new Date(ticket.replied_at).toLocaleString('ar-SA') : ''}
                  </p>
                </div>
              </div>
              <div className="bg-green-50 rounded-lg p-4 border-r-4 border-green-500">
                <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">{ticket.admin_reply}</p>
              </div>
            </div>
          )}

          {/* Reply Form */}
          {ticket.status !== 'CLOSED' && (
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Send className="text-blue-500" size={20} /> إرسال رد
              </h3>
              <textarea value={reply} onChange={(e) => setReply(e.target.value)}
                rows="5" placeholder="اكتب ردك هنا..."
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 mb-3" />
              <div className="flex gap-3">
                <button onClick={handleReply} disabled={sending}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white py-2.5 rounded-lg font-semibold hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2">
                  {sending ? 'جاري الإرسال...' : (<><Send size={18} /> إرسال الرد</>)}
                </button>
                <button onClick={handleClose}
                  className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex items-center gap-2">
                  <Lock size={18} /> إغلاق
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="font-bold text-gray-800 mb-4">📋 معلومات التذكرة</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-600">الحالة:</span><span className="font-semibold">{ticket.status_display}</span></div>
              <div className="flex justify-between"><span className="text-gray-600">الأولوية:</span><span className="font-semibold">{ticket.priority_display}</span></div>
              <div className="flex justify-between"><span className="text-gray-600">تاريخ الإنشاء:</span><span>{new Date(ticket.created_at).toLocaleString('ar-SA')}</span></div>
              {ticket.replied_at && (
                <div className="flex justify-between"><span className="text-gray-600">تاريخ الرد:</span><span>{new Date(ticket.replied_at).toLocaleString('ar-SA')}</span></div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="font-bold text-gray-800 mb-4">👤 معلومات المستخدم</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <User size={16} className="text-gray-400" />
                <span className="text-sm font-medium">{ticket.user_name}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={16} className="text-gray-400" />
                <span className="text-sm">{ticket.user_email}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default SupportTicketDetails;