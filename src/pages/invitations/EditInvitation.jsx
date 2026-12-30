// src/pages/invitations/EditInvitation.jsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowRight, Mail, Calendar, Clock, MapPin, 
  FileText, Image, Save, X
} from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { useInvitations } from '../../hooks/useInvitations';
import api from '../../services/api';

const EditInvitation = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { updateInvitation } = useInvitations();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    template: '',
    event_date: '',
    event_time: '',
    location: '',
    description: '',
    status: 'DRAFT',
  });

  useEffect(() => {
    fetchInvitation();
    fetchTemplates();
  }, [id]);

  const fetchInvitation = async () => {
    try {
      const response = await api.get(`/invitations/${id}/`);
      const inv = response.data;
      
      // تقسيم التاريخ والوقت
      const eventDate = new Date(inv.event_date);
      const dateStr = eventDate.toISOString().split('T')[0];
      const timeStr = eventDate.toTimeString().slice(0, 5);
      
      setFormData({
        title: inv.title || '',
        template: inv.template || '',
        event_date: dateStr,
        event_time: timeStr,
        location: inv.location || '',
        description: inv.description || '',
        status: inv.status || 'DRAFT',
      });
    } catch (error) {
      console.error('Fetch invitation error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTemplates = async () => {
    try {
      const response = await api.get('/templates/?is_active=true&page_size=100');
      setTemplates(response.data.results || []);
    } catch (error) {
      console.error('Fetch templates error:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    // دمج التاريخ والوقت
    const eventDateTime = `${formData.event_date}T${formData.event_time}:00`;
    
    const success = await updateInvitation(id, {
      title: formData.title,
      template: formData.template || null,
      event_date: eventDateTime,
      location: formData.location,
      description: formData.description,
      status: formData.status,
    });
    
    setSaving(false);
    if (success) navigate(`/invitations/${id}`);
  };

  if (loading) {
    return (
      <Layout title="...">
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="تعديل الدعوة">
      <Link 
        to={`/invitations/${id}`} 
        className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6"
      >
        <ArrowRight size={20} />
        العودة لتفاصيل الدعوة
      </Link>

      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white">
              <Mail size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">✏️ تعديل الدعوة</h2>
              <p className="text-sm text-gray-500">قم بتعديل بيانات الدعوة</p>
            </div>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                عنوان الدعوة <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute right-3 top-3 text-gray-400" size={20} />
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="مثال: أحمد & سارة"
                  required
                />
              </div>
            </div>

            {/* Template */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                القالب
              </label>
              <div className="relative">
                <Image className="absolute right-3 top-3 text-gray-400" size={20} />
                <select
                  name="template"
                  value={formData.template}
                  onChange={handleChange}
                  className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">بدون قالب</option>
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  التاريخ <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="absolute right-3 top-3 text-gray-400" size={20} />
                  <input
                    type="date"
                    name="event_date"
                    value={formData.event_date}
                    onChange={handleChange}
                    className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الوقت <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Clock className="absolute right-3 top-3 text-gray-400" size={20} />
                  <input
                    type="time"
                    name="event_time"
                    value={formData.event_time}
                    onChange={handleChange}
                    className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                المكان
              </label>
              <div className="relative">
                <MapPin className="absolute right-3 top-3 text-gray-400" size={20} />
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="مثال: قاعة النيل"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                الوصف
              </label>
              <div className="relative">
                <FileText className="absolute right-3 top-3 text-gray-400" size={20} />
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="4"
                  className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="وصف المناسبة..."
                />
              </div>
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                حالة الدعوة
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="DRAFT">🟡 مسودة</option>
                <option value="ACTIVE">🟢 منشورة</option>
                <option value="EXPIRED">⚫ منتهية</option>
              </select>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-6 border-t border-gray-100">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {saving ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    جاري الحفظ...
                  </>
                ) : (
                  <>
                    <Save size={20} />
                    حفظ التعديلات
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate(`/invitations/${id}`)}
                className="px-6 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 flex items-center gap-2"
              >
                <X size={20} />
                إلغاء
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default EditInvitation;