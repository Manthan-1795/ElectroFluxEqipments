import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  ExternalLink,
  Factory,
  FileDown,
  FileText,
  HelpCircle,
  Image,
  LayoutDashboard,
  Layers,
  LogOut,
  Magnet,
  Menu,
  MessageSquare,
  Package,
  Settings,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Products', to: '/admin/products', icon: Package },
  { label: 'Categories', to: '/admin/categories', icon: Layers },
  { label: 'Industries', to: '/admin/industries', icon: Factory },
  { label: 'Services', to: '/admin/services', icon: Wrench },
  { label: 'Enquiries', to: '/admin/enquiries', icon: MessageSquare },
  { label: 'Clients', to: '/admin/clients', icon: Building2 },
  { label: 'Testimonials', to: '/admin/testimonials', icon: Award },
  { label: 'Blogs', to: '/admin/blogs', icon: BookOpen },
  { label: 'Careers', to: '/admin/careers', icon: Briefcase },
  { label: 'Job Applications', to: '/admin/applications', icon: FileText },
  { label: 'Brochures', to: '/admin/brochures', icon: FileDown },
  { label: 'Gallery', to: '/admin/gallery', icon: Image },
  { label: 'FAQs', to: '/admin/faqs', icon: HelpCircle },
  { label: 'Website Settings', to: '/admin/settings', icon: Settings },
  { label: 'Profile', to: '/admin/profile', icon: User },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#174A78] text-white'
        : 'text-slate-300 hover:bg-white/10 hover:text-white'
    }`;

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#101D35] text-white w-64">
      <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
        <Link to="/admin/dashboard" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#174A78] flex items-center justify-center text-[#F28C28]">
            <Magnet className="w-4 h-4" />
          </div>
          <div>
            <span className="block font-bold text-sm tracking-tight">ELECTRO FLUX</span>
            <span className="block text-[10px] uppercase tracking-widest text-slate-400">
              Admin Portal
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={navClass}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-red-300 hover:bg-red-500/15 hover:text-red-200 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F6F9]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 h-full">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#101D35] hover:bg-slate-100"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-sm font-semibold text-[#101D35] hidden sm:inline">
              Electro Flux Content &amp; Lead Management
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#174A78] hover:underline"
            >
              <span>View Website</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <div className="flex items-center gap-2 pl-4 border-l border-slate-200">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-[#101D35]">{admin?.name}</p>
                <p className="text-[11px] uppercase tracking-wider text-[#697586]">
                  {admin?.role?.replace('_', ' ')}
                </p>
              </div>
              <Link
                to="/admin/profile"
                className="w-8 h-8 rounded-full bg-[#101D35] text-white flex items-center justify-center text-xs font-bold"
              >
                {admin?.name?.[0]?.toUpperCase() || 'A'}
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
