export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-6">
      <h1 className="text-6xl font-bold text-primary-blue mb-4">404</h1>
      <p className="text-xl text-text-sub mb-8">Page not found.</p>
      <a href="/" className="bg-primary-blue text-white px-8 py-3 rounded-2xl font-bold">Go Home</a>
    </div>
  );
}
