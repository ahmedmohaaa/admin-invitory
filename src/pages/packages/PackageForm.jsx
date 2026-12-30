import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowRight, CreditCard, Save, X, Check, Sparkles } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { usePackages } from '../../hooks/usePackages';
import api from '../../services/api';

const PackageForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const { features, fetchFeatures, createPackage, updatePackage } = usePackages();

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedFeatures, setSelectedFeatures] = useState([]);
  const [formData, setFormData] = useState({
    name: '', description: '', price: '', currency: 'EGP',
    duration_days: 30, max_invitations: 1, max_guests_per_invitation: 100,
    is_active: true, is_featured: false, sort_order: 0,
  });

  useEffect(() => {
    fetchFeatures();
    if (isEdit) fetchPackage();
  }, [id]);

  const fetchPackage = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/packages/${id}/`);
      const data = response.data;
      
      setFormData({
        name: data.name, description: data.description || '',
        price: data.price, currency: data.currency,
        duration_days: data.duration_days,
        max_invitations: data.max_invitations,
        max_guests_per_invitation: data.max_guests_per_invitation,
        is_active: data.is_active, is_featured: data.is_featured,
        sort_order: data.sort_order,
      });
      setSelectedFeatures(data.features.map(pf => pf.feature.id));
    } catch (error) {
      console.error('Fetch package error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const toggleFeature = (featureId) => {
    setSelectedFeatures(prev =>
      prev.includes(featureId)
        ? prev.filter(f => f !== featureId)
        : [...prev, featureId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    const payload = { ...formData, feature_ids: selectedFeatures };
    const success = isEdit ? await updatePackage(id, payload) : await createPackage(payload);
    
    setSaving(false);
    if (success) navigate('/packages');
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
    <Layout title={isEdit ? 'تعديل الباقة' : 'إضافة باقة جديدة'}>
      <Link to="/packages" className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6">
        <ArrowRight size={20} />
        العودة للباقات
      </Link>

      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white">
              <CreditCard size={24} />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">
              {isEdit ? '✏️ تعديل الباقة' : '➕ إضافة باقة جديدة'}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name & Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                اسم الباقة <span className="text-red-500">*</span>
              </label>
              <input
                type="text" name="name" value={formData.name} onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="مثال: Pro" required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">وصف الباقة</label>
              <textarea
                name="description" value={formData.description} onChange={handleChange}
                rows="3"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="مناسبة للأشخاص الذين لديهم عدة مناسبات..."
              />
            </div>

            {/* Pricing & Duration */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">السعر <span className="text-red-500">*</span></label>
                <input type="number" name="price" value={formData.price} onChange={handleChange} min="0" step="0.01"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">العملة</label>
                <select name="currency" value={formData.currency} onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg">
                  <option value="EGP">جنيه (EGP)</option>
                  <option value="USD">دولار (USD)</option>
                  <option value="SAR">ريال (SAR)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">المدة (أيام) <span className="text-red-500">*</span></label>
                <input type="number" name="duration_days" value={formData.duration_days} onChange={handleChange} min="1"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">ترتيب العرض</label>
                <input type="number" name="sort_order" value={formData.sort_order} onChange={handleChange} min="0"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg" />
              </div>
            </div>

            {/* Limits */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">عدد الدعوات <span className="text-red-500">*</span></label>
                <input type="number" name="max_invitations" value={formData.max_invitations} onChange={handleChange} min="1"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">عدد المدعوين لكل دعوة <span className="text-red-500">*</span></label>
                <input type="number" name="max_guests_per_invitation" value={formData.max_guests_per_invitation} onChange={handleChange} min="1"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500" required />
              </div>
            </div>

            {/* Features */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                <Sparkles size={18} className="text-purple-500" />
                المميزات المضمنة
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {features.map((feature) => {
                  const isSelected = selectedFeatures.includes(feature.id);
                  return (
                    <button
                      key={feature.id}
                      type="button"
                      onClick={() => toggleFeature(feature.id)}
                      className={`flex items-center gap-3 p-3 rounded-lg border-2 text-right transition-all ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded flex items-center justify-center ${
                        isSelected ? 'bg-blue-500 text-white' : 'bg-gray-200'
                      }`}>
                        {isSelected && <Check size={14} />}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">{feature.name}</p>
                        {feature.description && (
                          <p className="text-xs text-gray-500">{feature.description}</p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Status */}
            <div className="flex gap-6 p-4 bg-gray-50 rounded-lg">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="is_active" checked={formData.is_active} onChange={handleChange}
                  className="w-5 h-5 text-blue-600 rounded" />
                <span className="text-sm font-medium text-gray-700">🟢 باقة نشطة</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="is_featured" checked={formData.is_featured} onChange={handleChange}
                  className="w-5 h-5 text-yellow-500 rounded" />
                <span className="text-sm font-medium text-gray-700">⭐ الأكثر شعبية</span>
              </label>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-6 border-t border-gray-100">
              <button type="submit" disabled={saving}
                className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2">
                {saving ? 'جاري الحفظ...' : (<><Save size={20} /> حفظ الباقة</>)}
              </button>
              <button type="button" onClick={() => navigate('/packages')}
                className="px-6 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 flex items-center gap-2">
                <X size={20} /> إلغاء
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default PackageForm;