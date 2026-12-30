import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Save, FileAudio, X } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { useMusic } from '../../hooks/useMusic';
import api from '../../services/api';
import toast from 'react-hot-toast';

const MusicForm = () => {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { createTrack, updateTrack } = useMusic();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [audioFile, setAudioFile] = useState(null);
  const [currentAudioUrl, setCurrentAudioUrl] = useState('');
  const [formData, setFormData] = useState({
    title: '', artist: '', genre: '', duration: 0, sort_order: 0, is_active: true,
  });

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/music/${id}/`)
      .then((res) => {
        const t = res.data;
        setFormData({
          title: t.title || '',
          artist: t.artist || '',
          genre: t.genre || '',
          duration: t.duration || 0,
          sort_order: t.sort_order || 0,
          is_active: !!t.is_active,
        });
        setCurrentAudioUrl(t.audio_url || '');
      })
      .catch(() => toast.error('تعذر تحميل المقطوعة'))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  /* اختيار ملف + كشف المدة تلقائياً */
  const handleFile = (file) => {
    if (!file) return;
    setAudioFile(file);
    const url = URL.createObjectURL(file);
    const audio = new Audio(url);
    audio.onloadedmetadata = () => {
      setFormData((f) => ({ ...f, duration: Math.round(audio.duration) }));
      URL.revokeObjectURL(url);
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return toast.error('اسم المقطوعة مطلوب');
    if (!isEdit && !audioFile) return toast.error('يرجى إرفاق ملف صوتي');

    setSaving(true);
    const form = new FormData();
    form.append('title', formData.title);
    form.append('artist', formData.artist);
    form.append('genre', formData.genre);
    form.append('duration', formData.duration);
    form.append('sort_order', formData.sort_order);
    form.append('is_active', formData.is_active);
    if (audioFile) form.append('audio_file', audioFile);

    try {
      if (isEdit) await updateTrack(id, form);
      else await createTrack(form);
      navigate('/music');
    } catch (err) {
      const errs = err.response?.data;
      if (errs && typeof errs === 'object') {
        Object.values(errs).flat().forEach((m) => toast.error(String(m)));
      } else {
        toast.error('تعذر الحفظ');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout title="الموسيقى">
        <div className="p-12 flex justify-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title={isEdit ? 'تعديل مقطوعة' : 'رفع مقطوعة'}>
      <button
        onClick={() => navigate('/music')}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6"
      >
        <ArrowRight size={20} />
        <span>العودة للمكتبة</span>
      </button>

      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">
            {isEdit ? 'تعديل المقطوعة' : 'رفع مقطوعة جديدة'}
          </h1>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* الملف الصوتي */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                الملف الصوتي {!isEdit && <span className="text-red-500">*</span>}
              </label>
              <label className="flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed border-gray-200 rounded-xl hover:border-blue-400 hover:bg-blue-50/40 transition-colors cursor-pointer">
                <FileAudio size={32} className="text-gray-400" />
                <span className="text-sm text-gray-600">
                  {audioFile ? audioFile.name : 'اضغط لاختيار ملف صوتي (mp3 / wav / ogg / m4a)'}
                </span>
                {audioFile && (
                  <span className="text-xs text-gray-400">
                    {(audioFile.size / 1024 / 1024).toFixed(2)} MB
                  </span>
                )}
                <input
                  type="file"
                  accept="audio/*,.mp3,.wav,.ogg,.m4a"
                  hidden
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />
              </label>
              {isEdit && !audioFile && currentAudioUrl && (
                <audio controls src={currentAudioUrl} className="w-full mt-3" />
              )}
            </div>

            {/* الاسم */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                اسم المقطوعة <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                maxLength={150}
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="مثال: مقدمة الفرح الملكية"
              />
            </div>

            {/* الفنان + التصنيف */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">الفنان/المؤلف</label>
                <input
                  type="text"
                  maxLength={150}
                  value={formData.artist}
                  onChange={(e) => setFormData({ ...formData, artist: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="اختياري"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">التصنيف</label>
                <input
                  type="text"
                  maxLength={80}
                  value={formData.genre}
                  onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="مثال: زفاف / هادئ / شرقي"
                />
              </div>
            </div>

            {/* المدة + الترتيب */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">المدة (ثانية)</label>
                <input
                  type="number"
                  min={0}
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">الترتيب</label>
                <input
                  type="number"
                  min={0}
                  value={formData.sort_order}
                  onChange={(e) => setFormData({ ...formData, sort_order: Number(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* الحالة */}
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">مفعلة (تظهر في مصمم الدعوات)</span>
            </label>

            {/* أزرار */}
            <div className="flex gap-3 pt-4 border-t border-gray-100">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-60"
              >
                <Save size={18} />
                <span>{saving ? 'جارٍ الحفظ...' : 'حفظ'}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/music')}
                className="px-6 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
              >
                <X size={18} />
                <span>إلغاء</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default MusicForm;