import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Music2, Search, Filter, Plus, Play, Pause, Edit, Trash2,
  ToggleLeft, ToggleRight, ChevronLeft, ChevronRight, FileAudio,
} from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { useMusic } from '../../hooks/useMusic';

const MusicList = () => {
  const navigate = useNavigate();
  const {
    tracks, loading, pagination,
    fetchTracks, deleteTrack, toggleTrackStatus, updateFilters,
  } = useMusic();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [playingId, setPlayingId] = useState(null);
  const audioRef = useRef(null);

  /* إيقاف الصوت عند مغادرة الصفحة */
  useEffect(() => () => { if (audioRef.current) audioRef.current.pause(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    updateFilters({ search: searchTerm, is_active: statusFilter });
  };

  const handlePlay = (track) => {
    if (playingId === track.id) {
      audioRef.current?.pause();
      setPlayingId(null);
      return;
    }
    audioRef.current?.pause();
    const audio = new Audio(track.audio_url);
    audioRef.current = audio;
    audio.onended = () => setPlayingId(null);
    audio.play();
    setPlayingId(track.id);
  };

  const handleDelete = async (track) => {
    if (window.confirm(`هل أنت متأكد من حذف المقطوعة "${track.title}"؟`)) {
      await deleteTrack(track.id);
      if (playingId === track.id) setPlayingId(null);
    }
  };

  return (
    <Layout title="إدارة الموسيقى">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">مكتبة المقطوعات</h1>
          <p className="text-sm text-gray-500 mt-1">إجمالي {pagination.count} مقطوعة</p>
        </div>
        <button
          onClick={() => navigate('/music/add')}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all shadow-lg shadow-blue-500/30"
        >
          <Plus size={20} />
          <span>رفع مقطوعة</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-3 text-gray-400" size={20} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="بحث بالاسم أو الفنان أو التصنيف..."
                className="w-full pr-10 pl-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Filter size={18} />
              <span>الفلاتر</span>
            </button>
          </div>
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-100">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">الحالة</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">جميع الحالات</option>
                  <option value="true">مفعلة</option>
                  <option value="false">معطلة</option>
                </select>
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  تطبيق الفلاتر
                </button>
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Tracks Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-12 flex items-center justify-center">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
          </div>
        ) : tracks.length === 0 ? (
          <div className="p-12 text-center">
            <Music2 className="mx-auto text-gray-300 mb-4" size={64} />
            <p className="text-gray-500">لا توجد مقطوعات بعد</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">المقطوعة</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">التصنيف</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">المدة</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">الاستخدامات</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">الحالة</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {tracks.map((track) => (
                    <tr key={track.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handlePlay(track)}
                            className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
                              playingId === track.id
                                ? 'bg-green-500 text-white'
                                : 'bg-gradient-to-br from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700'
                            }`}
                            title={playingId === track.id ? 'إيقاف' : 'تشغيل'}
                          >
                            {playingId === track.id ? <Pause size={18} /> : <Play size={18} className="mr-0.5" />}
                          </button>
                          <div>
                            <p className="font-semibold text-gray-800">{track.title}</p>
                            <p className="text-sm text-gray-500">{track.artist || 'بدون فنان'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-700">
                          {track.genre || 'عام'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-gray-700" dir="ltr">{track.duration_display}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-gray-700">{track.usage_count || 0}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                          track.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {track.is_active ? 'مفعلة' : 'معطلة'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => navigate(`/music/${track.id}/edit`)}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            title="تعديل"
                          >
                            <Edit size={16} className="text-gray-600" />
                          </button>
                          <button
                            onClick={() => toggleTrackStatus(track.id)}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            title={track.is_active ? 'تعطيل' : 'تفعيل'}
                          >
                            {track.is_active
                              ? <ToggleRight size={16} className="text-orange-600" />
                              : <ToggleLeft size={16} className="text-green-600" />}
                          </button>
                          <button
                            onClick={() => handleDelete(track)}
                            className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                            title="حذف"
                          >
                            <Trash2 size={16} className="text-red-600" />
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
                <div className="text-sm text-gray-600">
                  صفحة {pagination.current_page} من {pagination.total_pages}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => fetchTracks(pagination.current_page - 1)}
                    disabled={!pagination.previous}
                    className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronRight size={18} />
                  </button>
                  <button
                    onClick={() => fetchTracks(pagination.current_page + 1)}
                    disabled={!pagination.next}
                    className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft size={18} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
};

export default MusicList;