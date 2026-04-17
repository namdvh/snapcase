import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const features = [
  {
    icon: "🎨",
    title: "Powerful Editor",
    description: "Add text, images, and shapes. Resize, rotate, and layer to perfection.",
  },
  {
    icon: "📱",
    title: "3D Preview",
    description: "See exactly how your design looks on a real phone case with our 3D viewer.",
  },
  {
    icon: "💾",
    title: "Save & Share",
    description: "Save your designs to your account and pick up where you left off anytime.",
  },
  {
    icon: "🛍️",
    title: "Marketplace",
    description: "Publish your designs and earn commissions when others purchase them.",
  },
];

const phoneModels = ["iPhone 15", "iPhone 16", "Samsung S24", "Pixel 9"];

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-20 sm:py-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium mb-8">
              <span>✨</span>
              Design your perfect phone case
            </div>
            <h1 className="text-5xl sm:text-7xl font-extrabold text-slate-900 mb-6 tracking-tight leading-tight">
              Design Cases That
              <span className="block text-indigo-600">Tell Your Story</span>
            </h1>
            <p className="text-xl text-slate-500 mb-10 max-w-2xl mx-auto leading-relaxed">
              Create stunning custom phone cases with our intuitive designer. Add photos, text,
              and artwork — then preview your creation in beautiful 3D.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/designer"
                className="px-8 py-4 text-lg font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
              >
                Start Designing Free
              </Link>
              <Link
                href="/dashboard"
                className="px-8 py-4 text-lg font-semibold border-2 border-slate-200 text-slate-700 rounded-xl hover:border-indigo-300 hover:text-indigo-600 transition-colors"
              >
                View My Designs
              </Link>
            </div>
            <p className="text-sm text-slate-400 mt-6">
              No credit card required · Works for {phoneModels.join(", ")} & more
            </p>
          </div>

          {/* Decorative phone mockups */}
          <div className="mt-16 flex justify-center gap-6 px-4 opacity-80">
            {["bg-pink-200", "bg-violet-200", "bg-cyan-200"].map((color, i) => (
              <div
                key={i}
                className={`w-24 h-44 ${color} rounded-[2rem] shadow-xl transform ${
                  i === 1 ? "scale-110 -translate-y-4" : i === 0 ? "-rotate-6" : "rotate-6"
                } border-4 border-white`}
              />
            ))}
          </div>
        </section>

        {/* Features */}
        <section className="py-20 sm:py-28 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-slate-900 mb-4">Everything You Need</h2>
              <p className="text-lg text-slate-500 max-w-xl mx-auto">
                A complete toolkit for creating and selling custom phone cases.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((f) => (
                <div key={f.title} className="p-6 rounded-2xl border border-slate-100 hover:border-indigo-200 hover:shadow-md transition-all group">
                  <div className="text-4xl mb-4">{f.icon}</div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">{f.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{f.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 bg-indigo-600">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
            <h2 className="text-4xl font-bold text-white mb-4">Ready to Create?</h2>
            <p className="text-indigo-200 text-lg mb-8">
              Join thousands of creators designing unique phone cases.
            </p>
            <Link
              href="/designer"
              className="inline-block px-8 py-4 text-lg font-semibold bg-white text-indigo-600 rounded-xl hover:bg-indigo-50 transition-colors shadow-lg"
            >
              Open the Designer
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
