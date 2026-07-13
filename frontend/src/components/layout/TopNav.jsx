import { useEffect, useState, useRef, useContext } from 'react';
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
// eslint-disable-next-line no-unused-vars
import { motion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';
import { AuthContext } from '../../context/AuthContext';

export default function TopNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useContext(AuthContext);
  const [searchParams] = useSearchParams();
  
  const [isDark, setIsDark] = useState(false);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  
  const dropdownRef = useRef(null);
  const isHomePage = location.pathname === '/';

  // Synchronize searchQuery with query param
  const urlSearchVal = searchParams.get('search') || '';
  useEffect(() => {
    setSearchQuery(urlSearchVal);
  }, [urlSearchVal]);

  // Scroll-based navbar effects
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setIsScrolled(latest > 50);
  });

  const navBgOpacity = useTransform(scrollY, [0, 100], [0, 1]);
  const logoScale = useTransform(scrollY, [0, 100], [1, 0.85]);
  const isTransparent = isHomePage && !isScrolled;

  // Header background transforms
  const homeBg = useTransform(
    navBgOpacity,
    [0, 1],
    isDark
      ? ['rgba(15, 23, 42, 0)', 'rgba(15, 23, 42, 0.95)']
      : ['rgba(255, 255, 255, 0)', 'rgba(255, 255, 255, 0.95)']
  );
  const homeBlur = useTransform(scrollY, [0, 100], ['blur(0px)', 'blur(24px)']);
  const homeShadow = useTransform(
    scrollY,
    [0, 100],
    isDark
      ? ['none', '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)']
      : ['none', '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)']
  );

  const normalBg = isDark ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)';
  const normalBlur = 'blur(24px)';
  const normalShadow = isDark
    ? '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)'
    : '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)';

  const headerBg = isHomePage ? homeBg : normalBg;
  const headerBlur = isHomePage ? homeBlur : normalBlur;
  const headerShadow = isHomePage ? homeShadow : normalShadow;

  useEffect(() => {
    const root = window.document.documentElement;
    if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      root.classList.add('dark');
      setIsDark(true);
    } else {
      root.classList.remove('dark');
      setIsDark(false);
    }
  }, []);

  useEffect(() => {
    setProfileDropdownOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!profileDropdownOpen) return;
    const onDoc = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [profileDropdownOpen]);

  const toggleDark = () => {
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.remove('dark');
      localStorage.theme = 'light';
      setIsDark(false);
    } else {
      root.classList.add('dark');
      localStorage.theme = 'dark';
      setIsDark(true);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/explore');
    }
  };

  const getLinkClass = (isActive) => {
    const base = 'px-4 py-2 rounded-full text-sm font-bold transition-all duration-200';
    if (isActive) {
      return `${base} bg-primary text-white shadow-md shadow-primary/20`;
    }
    if (isTransparent) {
      return `${base} text-white/95 hover:text-white hover:bg-white/10`;
    }
    return `${base} text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low`;
  };

  const getIconLinkClass = (isActive) => {
    const base = 'p-2.5 rounded-full transition-colors flex items-center justify-center';
    if (isActive) {
      return `${base} text-primary bg-primary/10 border border-primary/20`;
    }
    if (isTransparent) {
      return `${base} text-white/90 hover:text-white hover:bg-white/10`;
    }
    return `${base} text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low`;
  };

  const username = user?.username || 'Guest';
  const avatar = user?.profilePicture || `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=random&size=100`;

  return (
    <motion.header
      className="fixed top-0 left-0 w-full z-40 transition-shadow duration-200"
      style={{
        backgroundColor: headerBg,
        backdropFilter: headerBlur,
        boxShadow: headerShadow,
      }}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <motion.div style={{ scale: logoScale }} className="flex items-center gap-3 group shrink-0 min-w-0">
          <Link to="/" className="flex items-center gap-3 group shrink-0 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-teal-600 via-emerald-600 to-cyan-600 shadow-lg shadow-teal-600/25 flex items-center justify-center text-white font-black text-xs tracking-tight">
              TE
            </div>
            <div className="leading-tight min-w-0 hidden sm:block">
              <div className={`text-sm font-black tracking-tight transition-colors truncate ${
                isTransparent ? 'text-white' : 'text-on-surface group-hover:text-primary'
              }`}>
                Travel Explorer
              </div>
              <div className={`text-[11px] font-semibold transition-colors hidden sm:block ${
                isTransparent ? 'text-white/70' : 'text-on-surface-variant'
              }`}>
                Discover · Plan · Share
              </div>
            </div>
          </Link>
        </motion.div>

        {/* Primary Nav (Desktop only, always visible) */}
        <nav className="hidden lg:flex items-center gap-3 flex-grow justify-center max-w-xl">
          {/* Explore Link */}
          <NavLink to="/explore" className={({ isActive }) => getLinkClass(isActive)}>
            Explore
          </NavLink>

          {/* Search bar input */}
          <form onSubmit={handleSearchSubmit} className="relative flex items-center w-full max-w-[240px]">
            <span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-lg pointer-events-none">search</span>
            <input
              type="text"
              placeholder="Search places..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-9 pr-4 py-1.5 rounded-full text-xs transition-all ${
                isTransparent 
                  ? 'bg-white/10 border border-white/25 text-white placeholder:text-white/60 focus:bg-white/20 focus:ring-1 focus:ring-white/40' 
                  : 'bg-surface-container-high border border-outline-variant/15 text-on-surface placeholder:text-on-surface-variant/60 focus:bg-surface-container-highest focus:ring-1 focus:ring-primary/40'
              } focus:outline-none`}
            />
          </form>

          {/* Upload icon (+ symbol) */}
          <NavLink to="/upload" className={({ isActive }) => getIconLinkClass(isActive)} title="Upload Post">
            <span className="material-symbols-outlined text-[22px]">add_box</span>
          </NavLink>

          {/* AI Guide icon */}
          <NavLink to="/ai-guide" className={({ isActive }) => getIconLinkClass(isActive)} title="AI Guide">
            <span className="material-symbols-outlined text-[22px]">smart_toy</span>
          </NavLink>
        </nav>

        {/* Right Section Actions & Avatar */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Dark Mode toggle for mobile only */}
          <button
            type="button"
            onClick={toggleDark}
            className={`lg:hidden p-2.5 rounded-full transition-colors duration-200 ${
              isTransparent
                ? 'hover:bg-white/10 text-white'
                : 'hover:bg-surface-container-low text-on-surface-variant'
            }`}
            aria-label="Toggle dark mode"
          >
            <span className="material-symbols-outlined text-[22px]">
              {isDark ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          {/* Desktop User Avatar Dropdown (incorporates Dashboard, Map, Weather, Trips, logout) */}
          <div className="hidden lg:block relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setProfileDropdownOpen((v) => !v)}
              className={`flex items-center p-0.5 rounded-full transition-all duration-200 border ${
                profileDropdownOpen
                  ? 'border-primary'
                  : 'border-transparent hover:scale-105'
              }`}
              aria-expanded={profileDropdownOpen}
            >
              <img
                src={avatar}
                alt={username}
                className="w-8 h-8 rounded-full object-cover shadow-sm border border-outline-variant/10"
              />
            </button>

            {profileDropdownOpen && (
              <div className="absolute right-0 top-full mt-2 w-52 py-2 rounded-2xl bg-white dark:bg-slate-800 border border-outline-variant/20 shadow-xl z-50 animate-[fadeIn_0.15s_ease-out]">
                <div className="px-4 py-2 border-b border-outline-variant/10">
                  <p className="text-xs font-bold text-on-surface truncate">@{username}</p>
                  <p className="text-[10px] text-on-surface-variant truncate">{user?.email || 'Guest Traveler'}</p>
                </div>
                
                <Link
                  to="/profile"
                  onClick={() => setProfileDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-sm font-bold text-on-surface hover:bg-surface-container-low dark:hover:bg-slate-700/80 transition-colors"
                >
                  <span className="material-symbols-outlined text-lg">person</span>
                  Profile
                </Link>
                <Link
                  to="/trips"
                  onClick={() => setProfileDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-sm font-bold text-on-surface hover:bg-surface-container-low dark:hover:bg-slate-700/80 transition-colors"
                >
                  <span className="material-symbols-outlined text-lg">flight_takeoff</span>
                  Trips
                </Link>
                <Link
                  to="/map"
                  onClick={() => setProfileDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-sm font-bold text-on-surface hover:bg-surface-container-low dark:hover:bg-slate-700/80 transition-colors"
                >
                  <span className="material-symbols-outlined text-lg">map</span>
                  Map
                </Link>
                <Link
                  to="/dashboard"
                  onClick={() => setProfileDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-sm font-bold text-on-surface hover:bg-surface-container-low dark:hover:bg-slate-700/80 transition-colors"
                >
                  <span className="material-symbols-outlined text-lg">dashboard</span>
                  Dashboard
                </Link>
                <Link
                  to="/weather"
                  onClick={() => setProfileDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-sm font-bold text-on-surface hover:bg-surface-container-low dark:hover:bg-slate-700/80 transition-colors"
                >
                  <span className="material-symbols-outlined text-lg">cloudy</span>
                  Weather
                </Link>

                <div className="border-t border-outline-variant/10 my-1" />

                {/* Dark mode option in dropdown */}
                <button
                  type="button"
                  onClick={() => {
                    toggleDark();
                    setProfileDropdownOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-sm font-bold text-on-surface hover:bg-surface-container-low dark:hover:bg-slate-700/80 transition-colors text-left"
                >
                  <span className="material-symbols-outlined text-lg">{isDark ? 'light_mode' : 'dark_mode'}</span>
                  {isDark ? 'Light Mode' : 'Dark Mode'}
                </button>

                {user ? (
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setProfileDropdownOpen(false);
                      navigate('/login');
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-sm font-bold text-error hover:bg-error/5 dark:hover:bg-error/10 transition-colors text-left"
                  >
                    <span className="material-symbols-outlined text-lg text-error">logout</span>
                    Sign out
                  </button>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm font-bold text-primary hover:bg-primary/5 transition-colors"
                  >
                    <span className="material-symbols-outlined text-lg">login</span>
                    Sign in
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </motion.header>
  );
}
