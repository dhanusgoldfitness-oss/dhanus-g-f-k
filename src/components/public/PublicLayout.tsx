import { ReactNode } from 'react';

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F5F4F2] text-[#222222]">
      <header className="p-6 flex justify-between items-center bg-white shadow-sm">
        <h1 className="font-bold text-2xl">DGF AI SEO</h1>
        <nav className="flex gap-6 font-semibold text-subtext">
          <a href="/">Home</a>
          <a href="/pricing">Pricing</a>
          <a href="/demo">Demo</a>
          <a href="/login" className="bg-primary-blue text-white px-4 py-2 rounded-xl">Login</a>
        </nav>
      </header>
      <main className="p-10">{children}</main>
      <footer className="p-10 text-center text-subtext">
        &copy; 2026 DGF AI SEO. All rights reserved.
      </footer>
    </div>
  );
}
