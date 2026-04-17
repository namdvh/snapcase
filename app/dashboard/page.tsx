"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

type Design = {
  id: string;
  title: string;
  thumbnailUrl: string | null;
  phoneModel: string;
  published: boolean;
  updatedAt: string;
};

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [designs, setDesigns] = useState<Design[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (status === "authenticated") {
      fetchDesigns();
    }
  }, [status]); // eslint-disable-line react-hooks/exhaustive-deps

  async function fetchDesigns() {
    const res = await fetch("/api/designs");
    if (res.ok) {
      const data = await res.json();
      setDesigns(data);
    }
    setLoading(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this design?")) return;
    setDeleting(id);
    await fetch(`/api/designs/${id}`, { method: "DELETE" });
    setDesigns((prev) => prev.filter((d) => d.id !== id));
    setDeleting(null);
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-slate-400 text-lg">Loading your designs...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">My Designs</h1>
            <p className="text-slate-500 mt-1">
              {designs.length === 0
                ? "No designs yet"
                : `${designs.length} design${designs.length !== 1 ? "s" : ""}`}
            </p>
          </div>
          <Link
            href="/designer"
            className="px-5 py-2.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
          >
            + New Design
          </Link>
        </div>

        {designs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="text-6xl mb-4">🎨</div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">No designs yet</h2>
            <p className="text-slate-500 mb-8 max-w-sm">
              Create your first custom phone case design and see it in stunning 3D.
            </p>
            <Link
              href="/designer"
              className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
            >
              Start Designing
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {designs.map((design) => (
              <div
                key={design.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-md transition-shadow group"
              >
                {/* Thumbnail */}
                <div className="relative aspect-[9/16] bg-slate-100 overflow-hidden">
                  {design.thumbnailUrl ? (
                    <img
                      src={design.thumbnailUrl}
                      alt={design.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300 text-4xl">
                      📱
                    </div>
                  )}
                  {design.published && (
                    <span className="absolute top-2 right-2 px-2 py-0.5 text-xs font-semibold bg-green-500 text-white rounded-full">
                      Published
                    </span>
                  )}
                </div>

                {/* Info */}
                <div className="p-4">
                  <h3 className="font-semibold text-slate-900 truncate">{design.title}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {design.phoneModel.replace(/-/g, " ")} ·{" "}
                    {new Date(design.updatedAt).toLocaleDateString()}
                  </p>

                  <div className="flex gap-2 mt-3">
                    <Link
                      href={`/designer?id=${design.id}`}
                      className="flex-1 text-center py-1.5 text-sm font-medium bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(design.id)}
                      disabled={deleting === design.id}
                      className="px-3 py-1.5 text-sm font-medium bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
                    >
                      {deleting === design.id ? "..." : "🗑"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
