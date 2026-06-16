import { useEffect, useState } from "react";
import { Plus, ListOrdered } from "lucide-react";
import { useNavigate } from "react-router-dom";
import StatCard from "../../components/dashboard/StatCard";
import { useDashboardQuotes } from "../../hooks/quote/useDashboardQuotes";
import {
  getDashboardSummary,
  type GetDashboardSummaryResponse,
} from "../../app/services/dashboardApi";

export default function DashboardPage() {
  const navigate = useNavigate();
  const {
    stats,
    loading,
    error,
    refetch
  } = useDashboardQuotes();

  const [ceoSummary, setCeoSummary] = useState<GetDashboardSummaryResponse | null>(null);
  const [ceoLoading, setCeoLoading] = useState(true);
  const [ceoError, setCeoError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchSummary = async () => {
      try {
        setCeoLoading(true);
        const data = await getDashboardSummary();
        if (!cancelled) {
          setCeoSummary(data);
          setCeoError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setCeoError(
            err instanceof Error ? err.message : "Failed to fetch dashboard summary"
          );
        }
      } finally {
        if (!cancelled) {
          setCeoLoading(false);
        }
      }
    };

    fetchSummary();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-5">
      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-blue-700 p-6 text-white shadow-xl">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="mb-1.5 text-xs text-blue-200">
              AI-Assisted Quotation
            </p>
            <h3 className="mb-2 text-xl font-semibold tracking-tight">
              Turn unstructured RFQs into quote-ready data in minutes
            </h3>
            <p className="text-xs leading-5 text-slate-200">
              Upload customer emails, PDFs, images, or spreadsheets and convert
              them into structured cable specifications for engineering review.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => navigate("/quotes/new")}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-slate-900 shadow-lg transition hover:bg-slate-100"
            >
              <Plus size={16} />
              Start New Quote
            </button>
            <button
              onClick={() => navigate("/quotes/manager")}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg transition hover:bg-blue-700"
            >
              <ListOrdered size={16} />
              Quote Manager
            </button>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <div className="flex items-center justify-between gap-3">
            <span>{error}</span>

            <button
              onClick={refetch}
              className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Stat Cards */}
      {!loading && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <StatCard
              key={stat.title}
              title={stat.title}
              value={stat.value}
              change={stat.change}
            />
          ))}
        </div>
      )}

      {/* Skeleton while loading stats */}
      {loading && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
      )}

      {/* CEO Overview */}
      <div>
        <h3 className="mb-3 text-lg font-semibold tracking-tight text-slate-900">
          CEO Overview
        </h3>

        {ceoError && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {ceoError}
          </div>
        )}

        {!ceoLoading && ceoSummary && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Customers"
              value={String(ceoSummary.total_customers)}
              change=""
            />
            <StatCard
              title="With Quotes"
              value={String(ceoSummary.with_quotes)}
              change=""
            />
            <StatCard
              title="Without Quotes"
              value={String(ceoSummary.without_quotes)}
              change=""
            />
            <StatCard
              title="Total RFQs"
              value={String(ceoSummary.total_rfqs)}
              change=""
            />
            <StatCard
              title="Open RFQs"
              value={String(ceoSummary.open_rfqs)}
              change=""
            />
            <StatCard
              title="Approved"
              value={String(ceoSummary.approved)}
              change=""
            />
            <StatCard
              title="Avg Confidence"
              value={`${ceoSummary.avg_confidence}%`}
              change=""
            />
          </div>
        )}

        {ceoLoading && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}