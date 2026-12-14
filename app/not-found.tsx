import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="text-center">
        <div className="text-7xl font-bold text-slate-300 mb-4">404</div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Page not found</h1>
        <p className="text-slate-500 mb-6">The page you are looking for does not exist.</p>
        <Link href="/" className="inline-block px-6 py-3 rounded-full font-semibold text-white" style={{ background: "var(--primary, #0f6b5c)" }}>
          Go home
        </Link>
      </div>
    </div>
  );
}
