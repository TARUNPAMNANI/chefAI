'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import {
  LayoutDashboard,
  ShoppingBasket,
  BookOpen,
  ChefHat,
  CalendarDays,
  BarChart3,
  Settings,
  LogOut,
} from 'lucide-react';
import styles from './Sidebar.module.css';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/pantry', icon: ShoppingBasket, label: 'Pantry' },
  { href: '/recipes', icon: BookOpen, label: 'Recipes' },
  { href: '/chef', icon: ChefHat, label: 'AI Chef' },
  { href: '/mealplan', icon: CalendarDays, label: 'Meal Plan' },
  { href: '/stats', icon: BarChart3, label: 'Stats' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, profile, signOut } = useAuth();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Derive display info from profile or user metadata
  const displayName = profile?.full_name
    || user?.user_metadata?.full_name
    || user?.user_metadata?.name
    || 'User';
  const displayEmail = profile?.email || user?.email || '';
  const avatarUrl = profile?.avatar_url
    || user?.user_metadata?.avatar_url
    || user?.user_metadata?.picture
    || '';
  const initials = displayName
    ? displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  if (isMobile) {
    return (
      <nav className={styles.bottomNav}>
        {navItems.map(({ href, icon: Icon, label }) => (
          <Link
            key={href}
            href={href}
            className={`${styles.bottomNavItem} ${pathname === href ? styles.bottomNavItemActive : ''}`}
          >
            <Icon size={20} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    );
  }

  return (
    <aside className={styles.sidebar}>
      {/* Logo */}
      <div className={styles.logo}>
        <span className={styles.logoIcon}>👨‍🍳</span>
        <div>
          <h2 className={styles.logoTitle}>Digital Chef</h2>
          <p className={styles.logoSub}>AI Kitchen Companion</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className={styles.nav}>
        {navItems.map(({ href, icon: Icon, label }) => (
          <Link
            key={href}
            href={href}
            className={`${styles.navItem} ${pathname === href ? styles.navItemActive : ''}`}
          >
            <Icon size={20} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>

      {/* Bottom section */}
      <div className={styles.sidebarBottom}>
        <Link
          href="/settings"
          className={`${styles.navItem} ${pathname === '/settings' ? styles.navItemActive : ''}`}
        >
          <Settings size={20} />
          <span>Settings</span>
        </Link>

        <button onClick={signOut} className={styles.navItem} style={{ width: '100%' }}>
          <LogOut size={20} />
          <span>Sign Out</span>
        </button>

        <div className={styles.userCard}>
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={displayName}
              className={styles.avatarImg}
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className={styles.avatar}>{initials}</div>
          )}
          <div className={styles.userInfo}>
            <span className={styles.userName}>{displayName}</span>
            <span className={styles.userEmail}>{displayEmail}</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
