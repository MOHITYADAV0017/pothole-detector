import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Toaster from './Toaster'

export default function Layout() {
  return (
    <div className="relative flex min-h-dvh flex-col">
      {/* Ambient background */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_70%_55%_at_50%_0%,black,transparent)]" />
        <div className="absolute -top-44 left-1/2 h-[34rem] w-[52rem] -translate-x-1/2 rounded-full bg-accent/[0.13] blur-[140px]" />
        <div className="absolute top-1/3 -right-40 h-[26rem] w-[26rem] rounded-full bg-sky-500/[0.08] blur-[130px]" />
        <div className="absolute -bottom-40 -left-32 h-[24rem] w-[24rem] rounded-full bg-accent/[0.06] blur-[130px]" />
        {/* Vignette toward the base color */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,#0B0D12_100%)]" />
      </div>

      <Navbar />

      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>

      <footer className="relative mt-auto border-t border-white/[0.05]">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <span>
            <span className="font-display font-medium text-slate-400">RoadSense AI</span>
            {' · '}
            Pothole intelligence for safer roads
          </span>
          <span className="font-mono tracking-tight text-slate-600">v1.0 · edge vision</span>
        </div>
      </footer>

      <Toaster />
    </div>
  )
}
