import { Link, useLocation } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';

const icon = (active) => (active ? { fontVariationSettings: "'FILL' 1" } : {});

export default function MobileNav() {
  const location = useLocation();
  const { user } = useContext(AuthContext);

  const item = (to, symbol, matchPaths = [to]) => {
    const active = matchPaths.some((p) => (p === '/' ? location.pathname === '/' : location.pathname === p || location.pathname.startsWith(p + '/')));
    return (
      <Link
        to={to}
        className={`flex items-center justify-center p-3 rounded-xl min-w-0 flex-1 transition-colors duration-200 ${
          active ? 'text-primary' : 'text-slate-500 dark:text-slate-400'
        }`}
      >
        <span className="material-symbols-outlined text-[26px]" style={icon(active)}>
          {symbol}
        </span>
      </Link>
    );
  };

  const username = user?.username || 'Guest';
  const avatar = user?.profilePicture || `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=random&size=100`;
  const isProfileActive = location.pathname.startsWith('/profile');

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-between items-center px-2 py-2 bg-white/92 dark:bg-slate-900/92 backdrop-blur-xl lg:hidden border-t border-outline-variant/20">
      {item('/explore', 'explore')}
      {item('/explore?focus=search', 'search')}
      
      {/* Center Upload Button (larger icon) */}
      <Link to="/upload" className="flex items-center justify-center shrink-0 mx-2">
        <div className="bg-primary text-white w-12 h-12 rounded-full flex items-center justify-center shadow-lg shadow-primary/25 transition-transform duration-200 active:scale-95">
          <span className="material-symbols-outlined text-2xl font-black">add</span>
        </div>
      </Link>

      {item('/ai-guide', 'smart_toy')}
      
      {/* Profile avatar button */}
      <Link
        to="/profile"
        className={`flex items-center justify-center p-3 rounded-xl min-w-0 flex-1 transition-colors duration-200`}
      >
        <img
          src={avatar}
          alt="Profile"
          className={`w-6 h-6 rounded-full object-cover border-2 transition-all ${
            isProfileActive ? 'border-primary scale-105' : 'border-transparent'
          }`}
        />
      </Link>
    </nav>
  );
}
