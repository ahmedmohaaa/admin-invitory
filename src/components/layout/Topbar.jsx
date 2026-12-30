import { useState, useRef, useEffect } from 'react';
import { Bell, Search, Menu, Check, X, Mail, User, CreditCard, Settings, LogOut,Music2 } from 'lucide-react';
import { useNotifications } from '../../hooks/useNotifications';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const getNotificationIcon = (type) => {
  switch (type) {
    case 'SUCCESS': return <Check className="text-green-500" size={16} />;
    case 'WARNING': return <Mail className="text-yellow-500" size={16} />;
    case 'ERROR': return <X className="text-red-500" size={16} />;
    case 'INFO': return <User className="text-blue-500" size={16} />;
    default: return <Bell className="text-gray-500" size={16} />;
  }
};

const Topbar = ({ title, onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const notifRef = useRef(null);
  const userMenuRef = useRef(null);

  // إغلاق القوائم عند الضغط خارجها
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // البحث الفعلي - ينتقل للصفحة المناسبة
  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    const query = searchQuery.toLowerCase();

    // توجيه حسب نوع البحث
    if (query.includes('مستخدم') || query.includes('user')) {
      navigate('/users');
    } else if (query.includes('دعوة') || query.includes('invitation')) {
      navigate('/invitations');
    } else if (query.includes('قالب') || query.includes('template')) {
      navigate('/templates');
    } else if (query.includes('باقة') || query.includes('package')) {
      navigate('/packages');
    } else if (query.includes('طلب') || query.includes('order')) {
      navigate('/orders');
    } else if (query.includes('دعم') || query.includes('ticket')) {
      navigate('/support-tickets');
    } else if (query.includes('سجل') || query.includes('audit')) {
      navigate('/audit-logs');
    } else {
      // بحث عام - يمكن ربطه بـ API لاحقاً
      navigate(`/users?search=${encodeURIComponent(searchQuery)}`);
    }

    setSearchQuery('');
  };

  // اقتراحات البحث
  const searchSuggestions = [
    { label: 'المستخدمين', path: '/users', icon: User },
    { label: 'الدعوات', path: '/invitations', icon: Mail },
    { label: 'القوالب', path: '/templates', icon: CreditCard },
    { label: 'الموسيقى', path: '/music', icon: Music2 },
    { label: 'الباقات', path: '/packages', icon: CreditCard },
    { label: 'الطلبات', path: '/orders', icon: CreditCard },
    { label: 'المدفوعات', path: '/payments', icon: CreditCard },
    { label: 'الدعم الفني', path: '/support-tickets', icon: Mail },
    { label: 'سجل التدقيق', path: '/audit-logs', icon: Settings },
  ];

  const filteredSuggestions = searchQuery
    ? searchSuggestions.filter(s => s.label.includes(searchQuery))
    : searchSuggestions.slice(0, 5);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-20">
      <div className="flex items-center justify-between px-6 py-3">
        {/* Left: Title & Mobile Menu */}
        <div className="flex items-center gap-4 flex-1">
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Menu size={20} />
          </button>

          <div>
            <h2 className="text-lg font-bold text-gray-900">{title}</h2>
            <p className="text-xs text-gray-500 hidden md:block">
              {new Date().toLocaleDateString('ar-SA', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
        </div>

        {/* Center: Search Bar */}
        <div className="hidden md:flex items-center flex-1 max-w-md mx-6" ref={notifRef}>
          <form onSubmit={handleSearch} className="relative w-full">
            <div className={`flex items-center bg-gray-50 rounded-lg border transition-all ${
              searchFocused ? 'border-indigo-500 bg-white ring-2 ring-indigo-500/10' : 'border-gray-200'
            }`}>
              <Search size={16} className="text-gray-400 mr-3 ml-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
                placeholder="ابحث في النظام..."
                className="flex-1 bg-transparent border-none outline-none text-sm py-2 text-gray-700 placeholder-gray-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="p-1.5 text-gray-400 hover:text-gray-600 ml-1"
                >
                  <X size={14} />
                </button>
              )}
              <button
                type="submit"
                className="px-3 py-1.5 bg-indigo-500 text-white text-xs font-medium rounded-md ml-1 mr-1 hover:bg-indigo-600 transition-colors"
              >
                بحث
              </button>
            </div>

            {/* Search Suggestions Dropdown */}
            {searchFocused && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden z-50">
                <div className="p-2 border-b border-gray-100">
                  <p className="text-xs text-gray-500 px-2">اقتراحات</p>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {filteredSuggestions.length > 0 ? (
                    filteredSuggestions.map((s, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          navigate(s.path);
                          setSearchQuery('');
                          setSearchFocused(false);
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 text-right transition-colors"
                      >
                        <s.icon size={16} className="text-gray-400" />
                        <span className="text-sm text-gray-700">{s.label}</span>
                      </button>
                    ))
                  ) : (
                    <div className="p-4 text-center text-sm text-gray-500">
                      لا توجد نتائج
                    </div>
                  )}
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Right: Notifications & User */}
        <div className="flex items-center gap-2">
          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowUserMenu(false);
              }}
              className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute left-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50">
                <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-indigo-50 to-purple-50">
                  <h3 className="font-bold text-gray-900">الإشعارات</h3>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                    >
                      تعيين الكل كمقروء
                    </button>
                  )}
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {notifications && notifications.length > 0 ? (
                    notifications.slice(0, 10).map((notif) => (
                      <div
                        key={notif.id}
                        onClick={() => markAsRead(notif.id)}
                        className={`p-3 border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors ${
                          !notif.is_read ? 'bg-indigo-50/30' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                            {getNotificationIcon(notif.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 line-clamp-1">
                              {notif.title}
                            </p>
                            <p className="text-xs text-gray-500 line-clamp-2 mt-0.5">
                              {notif.message}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              {new Date(notif.created_at).toLocaleString('ar-SA', {
                                hour: '2-digit',
                                minute: '2-digit',
                                day: 'numeric',
                                month: 'short',
                              })}
                            </p>
                          </div>
                          {!notif.is_read && (
                            <div className="w-2 h-2 bg-indigo-500 rounded-full flex-shrink-0 mt-2"></div>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center">
                      <Bell className="mx-auto text-gray-300 mb-2" size={32} />
                      <p className="text-sm text-gray-500">لا توجد إشعارات</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Menu */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2 p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                {user?.username?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div className="text-right hidden lg:block">
                <p className="text-sm font-semibold text-gray-900 leading-tight">
                  {user?.username || 'Admin'}
                </p>
                <p className="text-xs text-gray-500">{user?.role_display || 'مدير'}</p>
              </div>
            </button>

            {showUserMenu && (
              <div className="absolute left-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50">
                <div className="p-3 border-b border-gray-100 bg-gradient-to-r from-indigo-50 to-purple-50">
                  <p className="text-sm font-bold text-gray-900">{user?.username}</p>
                  <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                </div>
                <div className="p-1">
                  <button
                    onClick={() => {
                      navigate('/settings');
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    <Settings size={16} className="text-gray-400" />
                    <span>الإعدادات</span>
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <LogOut size={16} />
                    <span>تسجيل الخروج</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;