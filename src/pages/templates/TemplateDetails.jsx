// src/pages/templates/TemplateDetails.jsx
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { 
  ArrowRight, Palette, Image, Calendar, Star, 
  DollarSign, Eye, Edit, Trash2, TrendingUp, 
  Heart, Share2, Download
} from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { useTemplates } from '../../hooks/useTemplates';
import api from '../../services/api';

const TemplateDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [template, setTemplate] = useState(null);
  const [loading, setLoading] = useState(true);
  const { deleteTemplate, toggleActive, toggleFeatured } = useTemplates();

  useEffect(() => {
    fetchTemplate();
  }, [id]);

  const fetchTemplate = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/templates/${id}/`);
      setTemplate(response.data);
    } catch (error) {
      console.error('Fetch template error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`هل أنت متأكد من حذف القالب "${template?.name}"؟`)) {
      const success = await deleteTemplate(id);
      if (success) navigate('/templates');
    }
  };

  const handleToggleActive = async () => {
    const success = await toggleActive(id, template.is_active);
    if (success) fetchTemplate();
  };

  const handleToggleFeatured = async () => {
    const success = await toggleFeatured(id, template.is_featured);
    if (success) fetchTemplate();
  };

  if (loading || !template) {
    return (
      <Layout title="...">
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title={`تفاصيل: ${template.name}`}>
      <Link 
        to="/templates" 
        className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6"
      >
        <ArrowRight size={20} />
        العودة للقوالب
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Preview Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Preview */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="relative aspect-video bg-gradient-to-br from-purple-100 to-pink-100">
              {template.background_url ? (
                <img 
                  src={template.background_url} 
                  alt={template.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Image size={64} className="text-purple-300" />
                </div>
              )}
              
              {/* Overlay Info */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-end p-8">
                <div className="text-white">
                  <div className="flex items-center gap-3 mb-3">
                    {template.is_featured && (
                      <span className="bg-yellow-400 text-yellow-900 px-3 py-1 text-sm font-bold rounded-full flex items-center gap-1">
                        <Star size={14} fill="currentColor" />
                        مميز
                      </span>
                    )}
                    <span className={`px-3 py-1 text-sm font-bold rounded-full ${
                      template.is_active 
                        ? 'bg-green-500' 
                        : 'bg-gray-500'
                    }`}>
                      {template.is_active ? '🟢 منشور' : '⚫ مخفي'}
                    </span>
                  </div>
                  <h1 className="text-4xl font-bold mb-2">{template.name}</h1>
                  <p className="text-white/80">{template.category_display}</p>
                </div>
              </div>
            </div>

            {/* Actions Bar */}
            <div className="p-6 flex flex-wrap gap-3">
              <button
                onClick={() => navigate(`/templates/${id}/edit`)}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg hover:shadow-lg"
              >
                <Edit size={18} />
                تعديل القالب
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
                <Eye size={18} />
                معاينة مباشرة
              </button>
              <button
                onClick={handleToggleActive}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                  template.is_active 
                    ? 'bg-orange-50 text-orange-600 hover:bg-orange-100' 
                    : 'bg-green-50 text-green-600 hover:bg-green-100'
                }`}
              >
                {template.is_active ? '⚫ إخفاء' : '🟢 نشر'}
              </button>
              <button
                onClick={handleToggleFeatured}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                  template.is_featured 
                    ? 'bg-yellow-50 text-yellow-600 hover:bg-yellow-100' 
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Heart size={18} fill={template.is_featured ? 'currentColor' : 'none'} />
                {template.is_featured ? 'إزالة من المميز' : 'إضافة للمميز'}
              </button>
              <button
                onClick={handleDelete}
                className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"
              >
                <Trash2 size={18} />
                حذف
              </button>
            </div>
          </div>

          {/* Info Cards */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">معلومات القالب</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-purple-50 rounded-lg">
                <p className="text-xs text-purple-600 mb-1">🎨 اسم القالب</p>
                <p className="font-bold text-gray-800">{template.name}</p>
              </div>
              
              <div className="p-4 bg-pink-50 rounded-lg">
                <p className="text-xs text-pink-600 mb-1">📂 نوع المناسبة</p>
                <p className="font-bold text-gray-800">{template.category_display}</p>
              </div>
              
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-xs text-blue-600 mb-1">🔗 الرابط المختصر</p>
                <code className="text-sm text-gray-800 font-mono">{template.slug}</code>
              </div>
              
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="text-xs text-green-600 mb-1">📊 عدد الاستخدامات</p>
                <p className="font-bold text-gray-800">{template.usage_count || 0} دعوة</p>
              </div>
              
              <div className="p-4 bg-orange-50 rounded-lg">
                <p className="text-xs text-orange-600 mb-1">📅 تاريخ الإنشاء</p>
                <p className="font-bold text-gray-800">
                  {new Date(template.created_at).toLocaleDateString('ar-SA')}
                </p>
              </div>
              
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-600 mb-1">🔄 آخر تحديث</p>
                <p className="font-bold text-gray-800">
                  {new Date(template.updated_at).toLocaleDateString('ar-SA')}
                </p>
              </div>
            </div>

            {template.description && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-100">
                <p className="text-sm text-gray-600 mb-1 font-semibold">📝 الوصف:</p>
                <p className="text-gray-800 whitespace-pre-wrap">{template.description}</p>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Thumbnail Preview */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-sm font-bold text-gray-800 mb-3">🖼️ صورة المعاينة</h3>
            <div className="aspect-[4/3] bg-gradient-to-br from-purple-100 to-pink-100 rounded-lg overflow-hidden">
              {template.thumbnail_url ? (
                <img 
                  src={template.thumbnail_url} 
                  alt="Thumbnail"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Image size={48} className="text-purple-300" />
                </div>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-sm font-bold text-gray-800 mb-4">📊 الإحصائيات</h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <span className="text-sm text-gray-700">الاستخدامات</span>
                <span className="font-bold text-blue-600">{template.usage_count || 0}</span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <span className="text-sm text-gray-700">الترتيب</span>
                <span className="font-bold text-purple-600">#{template.sort_order}</span>
              </div>
              
              {template.is_premium && (
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <span className="text-sm text-gray-700">السعر</span>
                  <span className="font-bold text-green-600">${template.price}</span>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-sm font-bold text-gray-800 mb-4">⚡ إجراءات سريعة</h3>
            
            <div className="space-y-2">
              <button className="w-full flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <Share2 size={18} className="text-blue-600" />
                <span className="text-sm font-medium text-gray-700">مشاركة الرابط</span>
              </button>
              
              <button className="w-full flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <Download size={18} className="text-green-600" />
                <span className="text-sm font-medium text-gray-700">تصدير البيانات</span>
              </button>
              
              <button 
                onClick={() => navigate(`/templates/${id}/edit`)}
                className="w-full flex items-center gap-3 p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
              >
                <Edit size={18} className="text-purple-600" />
                <span className="text-sm font-medium text-purple-700">تعديل القالب</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default TemplateDetails;