'use client';

import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  LayoutDashboard, Users, Calendar, Settings, ShieldCheck, LogOut, 
  BookOpen, FileText, ShoppingBag, ChevronDown, Zap, 
  Ticket, Image, Award, CalendarDays, MonitorPlay, Headphones, X, Mail, ClipboardList
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { AuthService } from '@/services/auth.service';
import { toast } from 'react-hot-toast';
import { AdminTopBar, type QuickJumpItem } from '@/features/admin/components/AdminTopBar';
import { SupportService } from '@/services/support.service';

const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Super Admin',
  EXPERT: 'Expert',
  SCHOOL_COORDINATOR: 'School Coordinator',
  OPS_MANAGER: 'Ops Manager',
  TEEN: 'Teen',
  PARENT: 'Parent',
  GUARDIAN: 'Guardian'
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, clearAuth, user } = useAuthStore();
  const isLoginPage = pathname === '/admin/login';
  
  const [mounted, setMounted] = useState(false);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openTicketCount, setOpenTicketCount] = useState<number>(0);
  
  // Password Reset State
  const token = useAuthStore((state) => state.token);
  const setAuth = useAuthStore((state) => state.setAuth);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  useEffect(() => {
    if (user?.requiresPasswordReset) {
      setShowPasswordModal(true);
    } else {
      setShowPasswordModal(false);
    }
  }, [user]);

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }
    setIsUpdatingPassword(true);
    try {
      await AuthService.resetAdminPassword(newPassword, token!);
      toast.success('Password updated successfully');
      setShowPasswordModal(false);
      if (user) {
        setAuth(token!, useAuthStore.getState().refreshToken!, { ...user, requiresPasswordReset: false });
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update password');
    } finally {
      setIsUpdatingPassword(false);
    }
  };
  
  const menuSections = React.useMemo(() => {
    const sections = [
      {
        title: 'Overview',
        items: [
          { name: 'Dashboard', icon: LayoutDashboard, href: '/admin/dashboard' },
        ],
      },
      {
        title: 'Commerce',
        items: [
          { name: 'Orders', icon: ShoppingBag, href: '/admin/orders' },
          { name: 'Store', icon: BookOpen, href: '/admin/products' },
        ],
      },
      {
        title: 'Learning & Experts',
        items: [
          { name: 'HerNext Course', icon: MonitorPlay, href: '/admin/course' },
          { name: user?.role === 'EXPERT' ? 'Consultations' : 'Experts & Consultations', icon: Calendar, href: '/admin/expert-consultations' },
          { name: 'My Calendar', icon: CalendarDays, href: '/admin/calendar' },
        ],
      },
      {
        title: 'Community & Schools',
        items: [
          {
            name: 'School Partnerships',
            icon: ShieldCheck,
            subItems: [
              { name: 'Partners List', icon: ShieldCheck, href: '/admin/schools' },
              { name: 'Sessions Calendar', icon: Calendar, href: '/admin/schools/sessions-calendar' },
            ],
          },
          {
            name: 'Connect',
            icon: Zap,
            subItems: [
              { name: 'Events', icon: Ticket, href: '/admin/connect/events' },
            ],
          },
        ],
      },
      {
        title: 'Content',
        items: [
          { name: 'Blogs', icon: FileText, href: '/admin/blogs' },
          { name: 'Surveys', icon: ClipboardList, href: '/admin/surveys' },
          { name: 'Assets', icon: Image, href: '/admin/assets' },
        ],
      },
      {
        title: 'Operations',
        items: [
          { name: 'User Management', icon: Users, href: '/admin/users' },
          { name: 'Support Desk', icon: Headphones, href: '/admin/support' },
          { name: 'Email Tester', icon: Mail, href: '/admin/email-tester' },
          { name: 'Settings', icon: Settings, href: '/admin/settings' },
        ],
      },
    ];

    return sections
      .map((section) => ({
        ...section,
        items:
          user?.role === 'EXPERT'
            ? section.items.filter((item) =>
                ['Connect', 'Consultations', 'My Calendar', 'Settings'].includes(item.name)
              )
            : section.items.filter((item) => item.name !== 'My Calendar'),
      }))
      .filter((section) => section.items.length > 0);
  }, [user?.role]);

  const filteredMenuItems = React.useMemo(
    () => menuSections.flatMap((section) => section.items),
    [menuSections]
  );

  const quickJumpItems = React.useMemo<QuickJumpItem[]>(() => {
    const items: QuickJumpItem[] = [];
    for (const section of menuSections) {
      for (const item of section.items) {
        if ('subItems' in item && item.subItems) {
          for (const sub of item.subItems) {
            items.push({ label: `${item.name}: ${sub.name}`, href: sub.href, group: section.title });
          }
        } else if ('href' in item && item.href) {
          items.push({ label: item.name, href: item.href, group: section.title });
        }
      }
    }
    return items;
  }, [menuSections]);

  useEffect(() => {
    setMounted(true);
    document.body.classList.add('admin-panel');
    return () => {
      document.body.classList.remove('admin-panel');
    };
  }, []);

  useEffect(() => {
    if (!mounted || !user) return;
    
    // Redirect experts away from dashboard or root to Consultations
    if (user.role === 'EXPERT' && (pathname === '/admin' || pathname === '/admin/dashboard')) {
      router.push('/admin/expert-consultations');
    }
  }, [mounted, user, pathname, router]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mounted || isLoginPage || !isAuthenticated || user?.role === 'EXPERT') {
      setOpenTicketCount(0);
      return;
    }

    let cancelled = false;
    const fetchOpenTickets = async () => {
      try {
        const res = await SupportService.adminListTickets({ status: 'ALL' });
        if (!cancelled) {
          setOpenTicketCount(res?.counts?.open ?? 0);
        }
      } catch {
        // Silently ignore badge polling errors so navigation stays clean
      }
    };

    fetchOpenTickets();
    const timer = setInterval(fetchOpenTickets, 60000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [mounted, isLoginPage, isAuthenticated, user?.role, pathname]);

  useEffect(() => {
    if (!mounted) return;
    
    // Auto-expand items that have active children on mount
    const activeItems = filteredMenuItems
      .filter(item => 'subItems' in item && item.subItems?.some(sub => pathname === sub.href || pathname.startsWith(sub.href + '/')))
      .map(item => item.name);
    
    setExpandedItems(prev => {
      const next = Array.from(new Set([...prev, ...activeItems]));
      if (next.length === prev.length && next.every((v, i) => v === prev[i])) {
        return prev;
      }
      return next;
    });
  }, [mounted, pathname, filteredMenuItems]);

  if (!mounted) return null;
  if (isLoginPage) return <>{children}</>;

  const handleLogout = () => {
    clearAuth();
    document.cookie = 'admin-token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    router.push('/admin/login');
  };

  const toggleExpand = (name: string) => {
    setExpandedItems(prev => 
      prev.includes(name) ? prev.filter(i => i !== name) : [...prev, name]
    );
  };

  const renderSidebarContent = (isMobile = false) => (
    <>
      <div className="flex items-center justify-between gap-3 px-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary-light rounded-xl flex items-center justify-center text-white shadow-md shadow-primary/20 shrink-0">
            <ShieldCheck size={22} />
          </div>
          <div>
            <p className="font-extrabold text-lg leading-tight tracking-tight">Admin<span className="text-primary">Panel</span></p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mt-0.5 opacity-70">Infano Care v2.0</p>
          </div>
        </div>
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto pr-1">
        {menuSections.map((section) => (
          <div key={section.title} className="space-y-1">
            <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70">
              {section.title}
            </p>
            {section.items.map((item) => {
              if ('subItems' in item && item.subItems) {
                const isSubActive = item.subItems.some(
                  (sub) => pathname === sub.href || pathname.startsWith(sub.href + '/')
                );
                const isExpanded = expandedItems.includes(item.name);

                return (
                  <div key={item.name} className="space-y-1">
                    <button
                      type="button"
                      onClick={() => toggleExpand(item.name)}
                      className={`flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl transition-all duration-200 group cursor-pointer ${
                        isSubActive
                          ? 'bg-primary/5 text-primary'
                          : 'hover:bg-primary/5 text-muted-foreground hover:text-primary'
                      }`}
                    >
                      <item.icon size={18} className={`shrink-0 ${isSubActive ? 'text-primary' : 'group-hover:scale-105 transition-transform'}`} />
                      <span className="font-medium text-[13.5px] flex-1 text-left truncate">{item.name}</span>
                      <ChevronDown size={15} className={`shrink-0 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                    </button>

                    {isExpanded && (
                      <div className="pl-5 space-y-0.5 animate-in slide-in-from-top-1 duration-200">
                        {item.subItems.map((sub) => {
                          const isChildActive =
                            pathname === sub.href ||
                            (sub.href !== '/admin/schools' && pathname.startsWith(sub.href + '/')) ||
                            (sub.href === '/admin/schools' && pathname.startsWith('/admin/schools/') && !pathname.startsWith('/admin/schools/sessions-calendar'));
                          return (
                            <Link
                              key={sub.name}
                              href={sub.href}
                              className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl transition-all duration-200 ${
                                isChildActive
                                  ? 'text-primary bg-primary/10 font-semibold'
                                  : 'text-muted-foreground hover:text-primary hover:bg-primary/5 font-medium'
                              }`}
                            >
                              <sub.icon size={15} className={isChildActive ? 'text-primary' : ''} />
                              <span className="text-[13px] truncate">{sub.name}</span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              const href = 'href' in item ? item.href : '/admin/dashboard';
              const isActive = pathname === href || pathname.startsWith(href + '/');
              return (
                <Link
                  key={item.name}
                  href={href}
                  className={`flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl transition-all duration-200 group ${
                    isActive
                      ? 'nav-item-active'
                      : 'hover:bg-primary/5 text-muted-foreground hover:text-primary'
                  }`}
                >
                  <item.icon size={18} className={`shrink-0 ${isActive ? 'text-white' : 'group-hover:scale-105 transition-transform'}`} />
                  <span className="font-medium text-[13.5px] flex-1 text-left truncate">{item.name}</span>
                  {item.name === 'Support Desk' && openTicketCount > 0 && (
                    <span
                      className={`shrink-0 min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-black inline-flex items-center justify-center ${
                        isActive
                          ? 'bg-white text-rose-600'
                          : 'bg-rose-600 text-white'
                      }`}
                    >
                      {openTicketCount > 99 ? '99+' : openTicketCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="pt-4 border-t border-border space-y-3">
        <div className="bg-secondary/50 rounded-xl p-3 flex items-center gap-3 border border-primary/5">
          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
            {user?.username?.[0]?.toUpperCase() || 'A'}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold truncate text-foreground">{user?.username || 'Admin'}</p>
            <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider truncate">{ROLE_LABELS[user?.role || ''] || user?.role || 'Staff'}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          suppressHydrationWarning
          className="flex items-center gap-3 px-3.5 py-2.5 w-full rounded-xl text-rose-500 hover:bg-rose-500/10 transition-all font-bold text-sm group cursor-pointer"
        >
          <LogOut size={18} className="group-hover:-translate-x-0.5 transition-transform" />
          <span>Logout</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-background admin-panel">
      {/* Desktop Sidebar */}
      <aside className="w-[260px] shrink-0 border-r border-border p-5 hidden lg:flex flex-col gap-6 bg-white/60 backdrop-blur-md sticky top-0 h-screen">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile/Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-[280px] max-w-[85vw] bg-white h-full p-5 flex flex-col gap-6 shadow-2xl animate-in slide-in-from-left duration-200">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <AdminTopBar
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          quickJumpItems={quickJumpItems}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          <div className="max-w-[1600px] mx-auto">
            {children}
          </div>
        </main>
      </div>

      {/* Force Password Update Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl border border-slate-100 animate-in fade-in zoom-in duration-300">
            <h2 className="text-2xl font-black text-slate-800 mb-2">Update Default Password</h2>
            <p className="text-sm text-slate-500 font-medium mb-6">
              For security reasons, you must change your default password before accessing the dashboard.
            </p>
            <form onSubmit={handlePasswordUpdate} className="space-y-5">
              <div>
                <label className="text-xs font-bold text-slate-700 mb-1.5 block">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 bg-slate-50/50 rounded-xl text-sm font-medium focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  placeholder="Enter strong password"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 mb-1.5 block">Confirm Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 bg-slate-50/50 rounded-xl text-sm font-medium focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  placeholder="Confirm new password"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={isUpdatingPassword}
                className="w-full py-3.5 bg-primary text-white rounded-xl text-sm font-black shadow-lg shadow-primary/30 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-70 disabled:scale-100 disabled:cursor-not-allowed mt-2"
              >
                {isUpdatingPassword ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
