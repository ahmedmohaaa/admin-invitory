import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Mail, Palette, CreditCard,
  Settings, LogOut, Star, Package, ChevronLeft, Sparkles,
  Calendar, ShoppingCart, RotateCcw, MessageSquare, Shield,
  FileText, UserCircle,Music2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useState } from 'react';

const menuItems = [
  { path: '/', label: 'لوحة التحكم', icon: LayoutDashboard, section: 'main' },
  { path: '/users', label: 'المستخدمين', icon: Users, section: 'main' },
  { path: '/invitations', label: 'الدعوات', icon: Mail, section: 'main' },
//  { path: '/guests', label: 'المدعوين', icon: UserCircle, section: 'main' },
  { path: '/music', label: 'الموسيقى', icon: Music2 },   // import { Music2 } from 'lucide-react';

  { path: '/templates', label: 'القوالب', icon: Palette, section: 'content' },
  { path: '/packages', label: 'الباقات', icon: Package, section: 'content' },
  { path: '/subscriptions', label: 'الاشتراكات', icon: CreditCard, section: 'content' },
  { path: '/orders', label: 'الطلبات', icon: ShoppingCart, section: 'finance' },
  { path: '/payments', label: 'المدفوعات', icon: CreditCard, section: 'finance' },
  { path: '/refunds', label: 'الاستردادات', icon: RotateCcw, section: 'finance' },
  { path: '/date-change-requests', label: 'تغيير التاريخ', icon: Calendar, section: 'support' },
  { path: '/support-tickets', label: 'الدعم الفني', icon: MessageSquare, section: 'support' },
  { path: '/audit-logs', label: 'سجل التدقيق', icon: Shield, section: 'support' },
];

const sectionLabels = {
  main: 'الرئيسية',
  content: 'المحتوى',
  finance: 'المالية',
  support: 'الإدارة',
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // تجميع العناصر حسب الأقسام
  const groupedItems = menuItems.reduce((acc, item) => {
    if (!acc[item.section]) acc[item.section] = [];
    acc[item.section].push(item);
    return acc;
  }, {});

  return (
    <aside
      className={`${collapsed ? 'w-20' : 'w-64'} bg-slate-900 h-screen fixed right-0 top-0 flex flex-col z-10 transition-all duration-300 border-l border-slate-800`}
    >
      {/* Logo */}
      <div className="p-5 border-b border-slate-800 relative">
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'}`}>
          <div className={`flex items-center gap-3 ${collapsed ? '' : ''}`}>
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 flex-shrink-0">
              <Sparkles className="text-white" size={20} />
            </div>
            {!collapsed && (
              <div>
                <h1 className="text-lg font-bold text-white">invitory</h1>
                <p className="text-xs text-slate-400">لوحة التحكم</p>
              </div>
            )}
          </div>
          {!collapsed && (
            <button
              onClick={() => setCollapsed(true)}
              className="p-1.5 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <ChevronLeft size={16} className="text-slate-400" />
            </button>
          )}
        </div>
        {collapsed && (
          <button
            onClick={() => setCollapsed(false)}
            className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-slate-900 border border-slate-700 rounded-full flex items-center justify-center shadow-lg hover:bg-slate-800"
          >
            <ChevronLeft size={12} className="text-slate-300 rotate-180" />
          </button>
        )}
      </div>

      {/* Menu */}
      <nav className="flex-1 p-3 overflow-y-auto custom-scrollbar">
        {Object.keys(groupedItems).map((section) => (
          <div key={section} className="mb-4">
            {!collapsed && (
              <div className="px-3 py-2 mb-1">
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                  {sectionLabels[section]}
                </p>
              </div>
            )}
            <div className="space-y-0.5">
              {groupedItems[section].map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 ${
                      collapsed ? 'justify-center' : ''
                    } ${
                      isActive
                        ? 'bg-indigo-500/10 text-indigo-400'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {isActive && (
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-400 rounded-l-full"></div>
                    )}
                    <item.icon
                      size={18}
                      className={`flex-shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300'}`}
                    />
                    {!collapsed && (
                      <span className={`text-sm ${isActive ? 'font-semibold' : 'font-medium'}`}>
                        {item.label}
                      </span>
                    )}
                    {/* Tooltip */}
                    {collapsed && (
                      <div className="absolute right-full mr-3 px-2.5 py-1.5 bg-slate-800 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50 shadow-lg border border-slate-700">
                        {item.label}
                      </div>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User Profile */}
      <div className="p-3 border-t border-slate-800">
        {!collapsed ? (
          <div className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {user?.username?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.username || 'Admin'}</p>
              <p className="text-xs text-slate-400 truncate">{user?.role_display || 'مدير النظام'}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-md transition-colors"
              title="تسجيل الخروج"
            >
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center p-2.5 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <LogOut size={18} />
          </button>
        )}
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgb(51, 65, 85);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgb(71, 85, 105);
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;
