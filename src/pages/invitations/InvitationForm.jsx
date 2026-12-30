import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowRight, Mail, Calendar, Clock, MapPin, 
  FileText, Image, Save, X, Palette
} from 'lucide-react';
import Layout from '../../components/layout/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';

const InvitationForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id; // إذا كان هناك id، فنحن في وضع التعديل
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    template: '',
    event_date: '',
    event_time: '20:00',
    location: '',
    description: '',
    status: 'DRAFT',
  });

  useEffect(() => {
    fetchTemplates();
    if (isEdit) {
      fetchInvitation();
    }
  }, [id]);

  const fetchTemplates = async () => {
    try {
      const response = await api.get('/templates/?is_active=true&page_size=100');
      setTemplates(response.data.results || []);
    } catch (error) {
      console.error('Fetch templates error:', error);
    }
  };

  const fetchInvitation = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/invitations/${id}/`);
      const inv = response.data;
      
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
      toast.error('فشل في جلب بيانات الدعوة');
      navigate('/invitations');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      toast.error('عنوان الدعوة مطلوب');
      return;
    }
    if (!formData.event_date || !formData.event_time) {
      toast.error('التاريخ والوقت مطلوبان');
      return;
    }

    setSaving(true);
    
    const eventDateTime = `${formData.event_date}T${formData.event_time}:00`;
    
    const payload = {
      title: formData.title,
      template: formData.template || null,
      event_date: eventDateTime,
      location: formData.location,
      description: formData.description,
      status: formData.status,
    };

    try {
      if (isEdit) {
        await api.patch(`/invitations/${id}/`, payload);
        toast.success('تم تحديث الدعوة بنجاح');
      } else {
        await api.post('/invitations/', payload);
        toast.success('تم إنشاء الدعوة بنجاح');
      }
      navigate('/invitations');
    } catch (error) {
      const errors = error.response?.data;
      if (errors && typeof errors === 'object') {
        Object.values(errors).flat().forEach(msg => toast.error(msg));
      } else {
        toast.error(isEdit ? 'فشل في تحديث الدعوة' : 'فشل في إنشاء الدعوة');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout title="...">
        <div className="flex justify-center h-64 items-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title={isEdit ? 'تعديل الدعوة' : 'إضافة دعوة جديدة'}>
      <Link to="/invitations" className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6">
        <ArrowRight size={20} />
        العودة للدعوات
      </Link>

      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white">
              <Mail size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                {isEdit ? '✏️ تعديل الدعوة' : '➕ إضافة دعوة جديدة'}
              </h2>
              <p className="text-sm text-gray-500">
                {isEdit ? 'قم بتعديل بيانات الدعوة' : 'أدخل بيانات الدعوة الجديدة'}
              </p>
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
                  className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500"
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
                <Palette className="absolute right-3 top-3 text-gray-400" size={20} />
                <select
                  name="template"
                  value={formData.template}
                  onChange={handleChange}
                  className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500"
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
                    className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500"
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
                    className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500"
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
                  className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500"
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
                  className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500"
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
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500"
              >
                <option value="DRAFT"> مسودة</option>
                <option value="ACTIVE">🟢 منشورة</option>
                <option value="EXPIRED">⚫ منتهية</option>
              </select>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-6 border-t border-gray-100">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-gradient-to-r from-purple-500 to-pink-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {saving ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    جاري الحفظ...
                  </>
                ) : (
                  <>
                    <Save size={20} />
                    {isEdit ? 'حفظ التعديلات' : 'إنشاء الدعوة'}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate('/invitations')}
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

export default InvitationForm;