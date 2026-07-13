export default function SplashScreen() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white text-slate-900 dark:bg-slate-950 dark:text-white splash-screen">
      <div className="relative flex flex-col items-center gap-6 p-8 rounded-[2rem] bg-white/95 dark:bg-slate-900/95 border border-slate-200/40 dark:border-slate-700/40 shadow-2xl backdrop-blur-xl splash-content">
        <span className="material-symbols-outlined text-6xl md:text-7xl text-primary drop-shadow-[0_20px_40px_rgba(16,185,129,0.22)]">
          explore
        </span>
        <div className="text-center splash-copy">
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">Travel Explorer</h1>
          <p className="mt-2 text-sm md:text-base text-slate-500 dark:text-slate-300 uppercase tracking-[0.24em]">
            Ghoomo duniya, par pollution mat failao
          </p>
        </div>
        <div className="h-1 w-28 rounded-full bg-primary/50 animate-pulse" />
      </div>
    </div>
  );
}
