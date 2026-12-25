import { getDb } from "@/lib/db/neon";
import { machines, inquiries as inquiriesTable, sellerRequests, conversionEvents } from "@/lib/db/schema";
import { eq, ne, gte, count } from "drizzle-orm";
import type { ConversionEventName } from "@/lib/analytics";
import AdminNav from "@/components/AdminNav";

export const dynamic = "force-dynamic";
import { MessageSquare, Truck, Factory, AlertCircle } from "lucide-react";
import Link from "next/link";

async function getStats() {
  try {
    const db = getDb();
    const [pendingInq, pendingReqs, activeMach] = await Promise.all([
      db.select({ count: count() }).from(inquiriesTable).where(eq(inquiriesTable.status, "待回覆")),
      db.select({ count: count() }).from(sellerRequests).where(eq(sellerRequests.status, "待聯繫")),
      db.select({ count: count() }).from(machines).where(ne(machines.isActive, false)),
    ]);
    return {
      pendingInquiries: pendingInq[0]?.count ?? 0,
      pendingSellerRequests: pendingReqs[0]?.count ?? 0,
      activeMachines: activeMach[0]?.count ?? 0,
    };
  } catch {
    return { pendingInquiries: 0, pendingSellerRequests: 0, activeMachines: 0 };
  }
}

// 讀取失敗時回傳 null，讓畫面顯示失敗而不是誤導的 0
async function getConversions() {
  try {
    const db = getDb();
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const [events, inq, reqs] = await Promise.all([
      db
        .select({ name: conversionEvents.name, count: count() })
        .from(conversionEvents)
        .where(gte(conversionEvents.createdAt, since))
        .groupBy(conversionEvents.name),
      db.select({ count: count() }).from(inquiriesTable).where(gte(inquiriesTable.createdAt, since)),
      db.select({ count: count() }).from(sellerRequests).where(gte(sellerRequests.createdAt, since)),
    ]);
    const eventCount = (name: ConversionEventName) =>
      events.find((e) => e.name === name)?.count ?? 0;

    return [
      { label: "LINE 點擊", count: eventCount("line_click") },
      { label: "電話點擊", count: eventCount("phone_click") },
      { label: "Email 點擊", count: eventCount("email_click") },
      { label: "開啟機台詢價", count: eventCount("inquiry_open") },
      { label: "詢價送出", count: inq[0]?.count ?? 0 },
      { label: "託售送出", count: reqs[0]?.count ?? 0 },
    ];
  } catch (error) {
    console.error("Error fetching conversions:", error);
    return null;
  }
}

export default async function AdminDashboardPage() {
  const [stats, conversions] = await Promise.all([getStats(), getConversions()]);

  const cards = [
    {
      href: "/admin/inquiries",
      icon: MessageSquare,
      label: "待回覆詢價",
      count: stats.pendingInquiries,
      urgent: stats.pendingInquiries > 0,
      color: "red",
    },
    {
      href: "/admin/seller-requests",
      icon: Truck,
      label: "待聯繫託售申請",
      count: stats.pendingSellerRequests,
      urgent: stats.pendingSellerRequests > 0,
      color: "amber",
    },
    {
      href: "/admin/machines",
      icon: Factory,
      label: "上架中機台",
      count: stats.activeMachines,
      urgent: false,
      color: "slate",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-900">
      <AdminNav />
      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-black text-white mb-8">概覽</h1>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {cards.map(({ href, icon: Icon, label, count, urgent }) => (
            <Link
              key={href}
              href={href}
              className="bg-slate-800 rounded-2xl p-6 hover:bg-slate-700 transition-colors cursor-pointer block"
            >
              <div className="flex items-start justify-between mb-4">
                <Icon className="text-slate-400" size={22} />
                {urgent && (
                  <span className="flex items-center gap-1 text-[10px] font-bold text-red-400">
                    <AlertCircle size={12} />
                    待處理
                  </span>
                )}
              </div>
              <div className="text-4xl font-black text-white mb-1">{count}</div>
              <div className="text-sm text-slate-400">{label}</div>
            </Link>
          ))}
        </div>

        <div className="mt-8 bg-slate-800 rounded-2xl p-6">
          <h2 className="text-sm font-bold text-slate-400 tracking-widest mb-4">近 30 天轉換</h2>
          {conversions ? (
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {conversions.map(({ label, count }) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-sm text-slate-400">{label}</dt>
                  <dd className="text-2xl font-black text-white">{count}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-sm font-bold text-red-400">轉換數據讀取失敗，請稍後重新整理。</p>
          )}
        </div>

        <div className="mt-8 bg-slate-800 rounded-2xl p-6">
          <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">
            快速連結
          </h2>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/upload"
              className="px-4 py-2 bg-red-600 text-white text-sm font-bold rounded-xl hover:bg-red-700 transition cursor-pointer"
            >
              + 新增機台
            </Link>
            <Link
              href="/used-equipment"
              target="_blank"
              className="px-4 py-2 bg-slate-700 text-white text-sm font-bold rounded-xl hover:bg-slate-600 transition cursor-pointer"
            >
              查看前台
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
