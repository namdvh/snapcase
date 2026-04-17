export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 font-semibold text-slate-700">
          <span>📱</span>
          <span>SnapCase</span>
        </div>
        <p className="text-sm text-slate-500">
          © {new Date().getFullYear()} SnapCase. Design your perfect phone case.
        </p>
      </div>
    </footer>
  );
}
