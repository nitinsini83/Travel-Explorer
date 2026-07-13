import { useLocation } from 'react-router-dom';
import TopNav from './TopNav';
import MobileNav from './MobileNav';
import FloatingAIAssistant from './FloatingAIAssistant';

export default function Layout({ children, noPadding = false }) {
  const { pathname } = useLocation();

  return (
    <div className="bg-surface dark:bg-slate-900 text-on-surface dark:text-slate-50 min-h-screen">
      <TopNav />
      <div key={pathname} className={`page-transition ${noPadding ? '' : 'pt-20 pb-24 lg:pb-10'}`}>
        {children}
      </div>
      <FloatingAIAssistant />
      <MobileNav />
    </div>
  );
}
