// src/pages/templates/TemplatesList.jsx
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Palette, Search, Filter, Eye, Edit, Trash2, 
  Plus, Star, Image, TrendingUp, Grid, List,
  MoreVertical, Heart, DollarSign
} from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { useTemplates } from '../../hooks/useTemplates';

const TemplatesList = () => {
  const navigate = useNavigate();
  const { 
    templates, loading, stats, categories, pagination,
    fetchTemplates, fetchStats, fetchCategories,
    deleteTemplate, toggleActive, toggleFeatured
  } = useTemplates();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // grid or list
  const [openMenuId, setOpenMenuId] = useState(null);

  useEffect(() => {
    fetchTemplates();
    fetchStats();
    fetchCategories();
  }, []);

  const handleSearch = () => {
    fetchTemplates(1, {
      search: searchTerm,
      category: categoryFilter,
      is_active: statusFilter,
    });
  };

  const handleReset = () => {
    setSearchTerm('');
    setCategoryFilter('');
    setStatusFilter('');
    fetchTemplates(1);
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`هل أنت متأكد من حذف القالب "${name}"؟\n\n⚠️ لا يمكن حذف قالب مستخدم في دعوات.`)) {
      const success = await deleteTemplate(id);
      if (success) {
        fetchTemplates(pagination.current_page);
        fetchStats();
      }
    }
  };

  const handleToggleActive = async (id, currentState) => {
    const success = await toggleActive(id, currentState);
    if (success) {
      fetchTemplates(pagination.current_page);
      fetchStats();
    }
  };

  const handleToggleFeatured = async (id, currentState) => {
    const success = await toggleFeatured(id, currentState);
    if (success) {
      fetchTemplates(pagination.current_page);
    }
  };

  const statCards = stats ? [
    { label: 'إجمالي القوالب', value: stats.total, icon: Palette, color: 'from-purple-500 to-pink-600' },
    { label: 'قوالب منشورة', value: stats.active, icon: Image, color: 'from-green-500 to-emerald-600' },
    { label: 'قوالب مميزة', value: stats.featured, icon: Star, color: 'from-yellow-500 to-orange-600' },
    { label: 'قوالب مدفوعة', value: stats.premium, icon: DollarSign, color: 'from-blue-500 to-indigo-600' },
  ] : [];

  return (
    <Layout title="إدارة القوالب">
      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {statCards.map((stat, i) => (
            <div key={i} className={`bg-gradient-to-br ${stat.color} p-6 rounded-xl shadow-lg text-white`}>
              <div className="flex items-center justify-between mb-2">
                <stat.icon size={24} className="opacity-80" />
                <TrendingUp size={16} className="opacity-60" />
              </div>
              <p className="text-3xl font-bold">{stat.value || 0}</p>
              <p className="text-sm opacity-90 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Search & Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-3 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute right-3 top-3 text-gray-400" size={18} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="🔍 بحث باسم القالب..."
              className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500"
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500"
          >
            <option value="">كل المناسبات</option>
            <option value="WEDDING">💒 أعراس</option>
            <option value="ENGAGEMENT">💍 خطوبة</option>
            <option value="BIRTHDAY">🎂 أعياد ميلاد</option>
            <option value="GRADUATION">🎓 تخرج</option>
            <option value="CORPORATE">🏢 شركات</option>
            <option value="OTHER">🎉 أخرى</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500"
          >
            <option value="">كل الحالات</option>
            <option value="true">🟢 منشور</option>
            <option value="false">⚫ مخفي</option>
          </select>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div className="flex items-center gap-3">
            <button
              onClick={handleSearch}
              className="flex items-center gap-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
            >
              <Filter size={18} />
              تطبيق الفلاتر
            </button>
            <button
              onClick={handleReset}
              className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              إعادة تعيين
            </button>
          </div>

          <div className="flex items-center gap-3">
            {/* View Mode Toggle */}
            <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-lg">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded ${viewMode === 'grid' ? 'bg-white shadow' : ''}`}
              >
                <Grid size={18} className={viewMode === 'grid' ? 'text-purple-600' : 'text-gray-400'} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded ${viewMode === 'list' ? 'bg-white shadow' : ''}`}
              >
                <List size={18} className={viewMode === 'list' ? 'text-purple-600' : 'text-gray-400'} />
              </button>
            </div>

            <button
              onClick={() => navigate('/templates/add')}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg hover:shadow-lg"
            >
              <Plus size={18} />
              إضافة قالب
            </button>
          </div>
        </div>
      </div>

      {/* Templates Grid/List */}
      {loading ? (
        <div className="bg-white rounded-xl p-12 flex justify-center">
          <div className="flex gap-2">
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
          </div>
        </div>
      ) : templates.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center">
          <Palette className="mx-auto text-gray-300 mb-4" size={64} />
          <p className="text-gray-500 mb-4">لا توجد قوالب</p>
          <button
            onClick={() => navigate('/templates/add')}
            className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
          >
            <Plus size={18} />
            إضافة أول قالب
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {templates.map((template) => (
            <div 
              key={template.id} 
              className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 group"
            >
              {/* Thumbnail */}
              <div className="relative aspect-[4/3] bg-gradient-to-br from-purple-100 to-pink-100 overflow-hidden">
                {template.thumbnail_url ? (
                  <img 
                    src={template.thumbnail_url} 
                    alt={template.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Image size={48} className="text-purple-300" />
                  </div>
                )}
                
                {/* Badges */}
                <div className="absolute top-3 right-3 flex flex-col gap-2">
                  {template.is_featured && (
                    <span className="bg-yellow-400 text-yellow-900 px-2 py-1 text-xs font-bold rounded-full flex items-center gap-1 shadow-lg">
                      <Star size={12} fill="currentColor" />
                      مميز
                    </span>
                  )}
                  {template.is_premium && (
                    <span className="bg-purple-600 text-white px-2 py-1 text-xs font-bold rounded-full flex items-center gap-1 shadow-lg">
                      <DollarSign size={12} />
                      مدفوع
                    </span>
                  )}
                  <span className={`px-2 py-1 text-xs font-bold rounded-full shadow-lg ${
                    template.is_active 
                      ? 'bg-green-500 text-white' 
                      : 'bg-gray-500 text-white'
                  }`}>
                    {template.is_active ? '🟢 منشور' : '⚫ مخفي'}
                  </span>
                </div>

                {/* Overlay Actions */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                  <button
                    onClick={() => navigate(`/templates/${template.id}`)}
                    className="p-3 bg-white rounded-full text-purple-600 hover:scale-110 transition-transform"
                  >
                    <Eye size={20} />
                  </button>
                  <button
                    onClick={() => navigate(`/templates/${template.id}/edit`)}
                    className="p-3 bg-white rounded-full text-blue-600 hover:scale-110 transition-transform"
                  >
                    <Edit size={20} />
                  </button>
                  <button
                    onClick={() => handleDelete(template.id, template.name)}
                    className="p-3 bg-white rounded-full text-red-600 hover:scale-110 transition-transform"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>

              {/* Info */}
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800 mb-1">{template.name}</h3>
                    <p className="text-xs text-gray-500">{template.category_display}</p>
                  </div>
                  <button
                    onClick={() => handleToggleFeatured(template.id, template.is_featured)}
                    className={`p-1.5 rounded-lg transition-colors ${
                      template.is_featured 
                        ? 'text-yellow-500 bg-yellow-50' 
                        : 'text-gray-300 hover:text-yellow-500 hover:bg-yellow-50'
                    }`}
                  >
                    <Heart size={18} fill={template.is_featured ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <TrendingUp size={14} />
                    <span>{template.usage_count || 0} استخدام</span>
                  </div>
                  {template.is_premium && (
                    <span className="text-sm font-bold text-purple-600">
                      ${template.price}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* List View */
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">المعاينة</th>
                  <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">القالب</th>
                  <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">النوع</th>
                  <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">الحالة</th>
                  <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">الاستخدام</th>
                  <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {templates.map((template) => (
                  <tr key={template.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="w-20 h-14 rounded-lg bg-gradient-to-br from-purple-100 to-pink-100 overflow-hidden">
                        {template.thumbnail_url ? (
                          <img 
                            src={template.thumbnail_url} 
                            alt={template.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Image size={20} className="text-purple-300" />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-gray-800">{template.name}</p>
                        {template.is_featured && (
                          <Star size={14} className="text-yellow-500" fill="currentColor" />
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{template.category_display}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                        template.is_active 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-gray-100 text-gray-700'
                      }`}>
                        {template.is_active ? '🟢 منشور' : '⚫ مخفي'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{template.usage_count || 0}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => navigate(`/templates/${template.id}`)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => navigate(`/templates/${template.id}/edit`)}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleToggleActive(template.id, template.is_active)}
                          className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg"
                        >
                          {template.is_active ? '⚫' : '🟢'}
                        </button>
                        <button
                          onClick={() => handleDelete(template.id, template.name)}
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

          {/* Pagination */}
          {pagination.total_pages > 1 && (
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
              <p className="text-sm text-gray-600">
                صفحة {pagination.current_page} من {pagination.total_pages}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => fetchTemplates(pagination.current_page - 1)}
                  disabled={!pagination.previous}
                  className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                >
                  السابق
                </button>
                <button
                  onClick={() => fetchTemplates(pagination.current_page + 1)}
                  disabled={!pagination.next}
                  className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                >
                  التالي
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </Layout>
  );
};

export default TemplatesList;