// src/pages/templates/TemplateForm.jsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowRight, Palette, Image, Upload, Save, X, 
  Star, DollarSign, Eye
} from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { useTemplates } from '../../hooks/useTemplates';
import api from '../../services/api';

const TemplateForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { createTemplate, updateTemplate } = useTemplates();
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isEdit, setIsEdit] = useState(!!id);
  
  const [formData, setFormData] = useState({
    name: '',
    category: 'WEDDING',
    thumbnail: null,
    background_image: null,
    is_active: true,
    is_featured: false,
    is_premium: false,
    price: 0,
    sort_order: 0,
    description: '',
  });

  const [previews, setPreviews] = useState({
    thumbnail: null,
    background: null,
  });

  useEffect(() => {
    if (isEdit) {
      fetchTemplate();
    }
  }, [id]);

  const fetchTemplate = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/templates/${id}/`);
      const data = response.data;
      
      setFormData({
        name: data.name || '',
        category: data.category || 'WEDDING',
        thumbnail: null,
        background_image: null,
        is_active: data.is_active,
        is_featured: data.is_featured,
        is_premium: data.is_premium,
        price: data.price || 0,
        sort_order: data.sort_order || 0,
        description: data.description || '',
      });

      setPreviews({
        thumbnail: data.thumbnail_url,
        background: data.background_url,
      });
    } catch (error) {
      console.error('Fetch template error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleFileChange = (e, fieldName) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, [fieldName]: file });
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviews({
          ...previews,
          [fieldName === 'thumbnail' ? 'thumbnail' : 'background']: reader.result,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    const data = new FormData();
    data.append('name', formData.name);
    data.append('category', formData.category);
    data.append('is_active', formData.is_active);
    data.append('is_featured', formData.is_featured);
    data.append('is_premium', formData.is_premium);
    data.append('price', formData.price);
    data.append('sort_order', formData.sort_order);
    data.append('description', formData.description);

    if (formData.thumbnail) {
      data.append('thumbnail', formData.thumbnail);
    }
    if (formData.background_image) {
      data.append('background_image', formData.background_image);
    }

    let success;
    if (isEdit) {
      success = await updateTemplate(id, data);
    } else {
      success = await createTemplate(data);
    }

    setSaving(false);
    if (success) {
      navigate('/templates');
    }
  };

  if (loading) {
    return (
      <Layout title="...">
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title={isEdit ? 'تعديل القالب' : 'إضافة قالب جديد'}>
      <Link 
        to="/templates" 
        className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6"
      >
        <ArrowRight size={20} />
        العودة للقوالب
      </Link>

      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white">
              <Palette size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                {isEdit ? '✏️ تعديل القالب' : '➕ إضافة قالب جديد'}
              </h2>
              <p className="text-sm text-gray-500">
                {isEdit ? 'قم بتعديل بيانات القالب' : 'أدخل بيانات القالب الجديد'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name & Category */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  اسم القالب <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Palette className="absolute right-3 top-3 text-gray-400" size={20} />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                    placeholder="مثال: Royal Wedding"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  نوع المناسبة <span className="text-red-500">*</span>
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                  required
                >
                  <option value="WEDDING">💒 أعراس</option>
                  <option value="ENGAGEMENT">💍 خطوبة</option>
                  <option value="BIRTHDAY">🎂 أعياد ميلاد</option>
                  <option value="GRADUATION">🎓 تخرج</option>
                  <option value="CORPORATE">🏢 شركات</option>
                  <option value="OTHER">🎉 أخرى</option>
                </select>
              </div>
            </div>

            {/* Images */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Thumbnail */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  صورة المعاينة <span className="text-red-500">*</span>
                </label>
                <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 hover:border-purple-500 transition-colors">
                  {previews.thumbnail ? (
                    <div className="relative">
                      <img 
                        src={previews.thumbnail} 
                        alt="Preview"
                        className="w-full h-48 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, thumbnail: null });
                          setPreviews({ ...previews, thumbnail: isEdit ? previews.thumbnail : null });
                        }}
                        className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center h-48 cursor-pointer">
                      <Upload className="text-gray-400 mb-2" size={32} />
                      <p className="text-sm text-gray-500">اضغط لرفع الصورة</p>
                      <p className="text-xs text-gray-400 mt-1">PNG, JPG حتى 5MB</p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, 'thumbnail')}
                        className="hidden"
                        required={!isEdit}
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* Background */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  صورة الخلفية <span className="text-red-500">*</span>
                </label>
                <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 hover:border-purple-500 transition-colors">
                  {previews.background ? (
                    <div className="relative">
                      <img 
                        src={previews.background} 
                        alt="Background"
                        className="w-full h-48 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, background_image: null });
                          setPreviews({ ...previews, background: isEdit ? previews.background : null });
                        }}
                        className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center h-48 cursor-pointer">
                      <Image className="text-gray-400 mb-2" size={32} />
                      <p className="text-sm text-gray-500">اضغط لرفع صورة الخلفية</p>
                      <p className="text-xs text-gray-400 mt-1">PNG, JPG حتى 5MB</p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, 'background_image')}
                        className="hidden"
                        required={!isEdit}
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                وصف القالب
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                placeholder="وصف مختصر للقالب..."
              />
            </div>

            {/* Settings */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 bg-gray-50 rounded-lg">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ترتيب العرض
                </label>
                <input
                  type="number"
                  name="sort_order"
                  value={formData.sort_order}
                  onChange={handleChange}
                  min="0"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
                <p className="text-xs text-gray-500 mt-1">الأصغر يظهر أولاً</p>
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={formData.is_active}
                    onChange={handleChange}
                    className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-700">🟢 منشور</p>
                    <p className="text-xs text-gray-500">ظاهر للمستخدمين</p>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="is_featured"
                    checked={formData.is_featured}
                    onChange={handleChange}
                    className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-700">⭐ قالب مميز</p>
                    <p className="text-xs text-gray-500">يظهر في الصفحة الرئيسية</p>
                  </div>
                </label>
              </div>

              <div>
                <label className="flex items-center gap-3 cursor-pointer mb-3">
                  <input
                    type="checkbox"
                    name="is_premium"
                    checked={formData.is_premium}
                    onChange={handleChange}
                    className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-700">💎 قالب مدفوع</p>
                    <p className="text-xs text-gray-500">يتطلب شراء</p>
                  </div>
                </label>
                
                {formData.is_premium && (
                  <div className="relative">
                    <DollarSign className="absolute right-3 top-3 text-gray-400" size={18} />
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                      className="w-full pr-10 pl-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                      placeholder="السعر"
                    />
                  </div>
                )}
              </div>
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
                    {isEdit ? 'حفظ التعديلات' : 'إضافة القالب'}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate('/templates')}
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

export default TemplateForm;