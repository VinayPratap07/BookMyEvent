import { useState, useEffect } from "react";
import {
  FiCalendar,
  FiClock,
  FiMonitor,
  FiSave,
  FiSearch,
  FiTag,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";
import ErrorState from "../../Components/Error";
import LoadingScreen from "../../Components/Loading";
import { usePricing } from "../../Hooks/usePricing";
import type {
  ShowPricingItem,
  ShowSeatPrices,
} from "../../Types/PricingPage_Types";

interface PriceDraft {
  standard: string;
  premium: string;
  vip: string;
}

const formatShowDate = (date: string) => {
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? date
    : parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const formatStartTime = (time: string) => time?.slice(0, 5) ?? "";

function SetPricingPage() {
  const { isLoading, error, shows = [], addPrices } = usePricing();
  console.log(shows);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "unpriced" | "priced"
  >("all");
  const [drafts, setDrafts] = useState<Record<string, PriceDraft>>({});

  useEffect(() => {
    setDrafts((prev) => {
      const next = { ...prev };

      shows.forEach((show: ShowPricingItem) => {
        if (!next[show.show_id]) {
          next[show.show_id] = {
            standard: show.standard_price?.toString() ?? "",
            premium: show.premium_price?.toString() ?? "",
            vip: show.vip_price?.toString() ?? "",
          };
        }
      });

      return next;
    });
  }, [shows]);

  if (isLoading) return <LoadingScreen />;
  if (error) return <ErrorState />;

  const handlePriceChange = (
    showId: string,
    tier: keyof PriceDraft,
    value: string,
  ) => {
    if (value !== "" && Number(value) < 0) return;

    setDrafts((prev) => ({
      ...prev,
      [showId]: {
        ...prev[showId],
        [tier]: value,
      },
    }));
  };

  const isShowConfigured = (show: ShowPricingItem) =>
    show.standard_price != null &&
    show.premium_price != null &&
    show.vip_price != null;

  const hasUnsavedChanges = (show: ShowPricingItem) => {
    const draft = drafts[show.show_id];
    if (!draft) return false;

    return (
      draft.standard !== (show.standard_price?.toString() ?? "") ||
      draft.premium !== (show.premium_price?.toString() ?? "") ||
      draft.vip !== (show.vip_price?.toString() ?? "")
    );
  };

  const handleSave = (show: ShowPricingItem) => {
    const draft = drafts[show.show_id];

    if (
      !draft ||
      !draft.standard ||
      !draft.premium ||
      !draft.vip ||
      [draft.standard, draft.premium, draft.vip].some(
        (price) => !Number.isFinite(Number(price)) || Number(price) <= 0,
      )
    ) {
      return;
    }

    const data: ShowSeatPrices = {
      show_id: show.show_id,
      seat_prices: [
        { seat_type: "standard", price: Number(draft.standard) },
        { seat_type: "premium", price: Number(draft.premium) },
        { seat_type: "vip", price: Number(draft.vip) },
      ],
    };

    addPrices(data);
  };

  const filteredShows = (shows as ShowPricingItem[]).filter((show) => {
    const matchesSearch =
      show.event_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      show.screen_name.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;
    if (filterStatus === "priced") return isShowConfigured(show);
    if (filterStatus === "unpriced") return !isShowConfigured(show);

    return true;
  });

  const unpricedCount = shows.filter(
    (show: ShowPricingItem) => !isShowConfigured(show),
  ).length;

  return (
    <div className="w-full min-h-screen bg-[#0c0d12] text-gray-200 p-6 sm:p-8 font-sans space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-purple-950/40 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Show Tier Pricing
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Configure Standard, Premium, and VIP ticket rates for scheduled
            shows.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="px-3.5 py-2 rounded-xl bg-[#161822] border border-purple-950/50 flex items-center gap-2">
            <FiTag className="w-4 h-4 text-purple-400" />
            <span className="text-gray-400">Total Shows:</span>
            <span className="font-bold text-white font-mono">
              {shows.length}
            </span>
          </div>

          {unpricedCount > 0 && (
            <div className="px-3.5 py-2 rounded-xl bg-amber-950/30 border border-amber-800/40 flex items-center gap-2 text-amber-300">
              <FiAlertCircle className="w-4 h-4" />
              <span className="font-semibold">{unpricedCount} Unpriced</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <FiSearch className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by movie or screen name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#161822] border border-[#23263b] rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-500 outline-none focus:border-purple-600 transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 bg-[#161822] p-1 rounded-xl border border-[#23263b] self-start">
          {(["all", "unpriced", "priced"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterStatus(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filterStatus === tab
                  ? "bg-purple-600 text-white shadow"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              {tab === "all"
                ? "All Shows"
                : tab === "unpriced"
                  ? "Pending Pricing"
                  : "Configured"}
            </button>
          ))}
        </div>
      </div>

      {filteredShows.length === 0 ? (
        <div className="p-12 rounded-3xl bg-[#161822] border border-purple-950/50 text-center space-y-2">
          <p className="text-sm font-semibold text-gray-300">
            No matching shows found
          </p>
          <p className="text-xs text-gray-500">
            Adjust your search filter or schedule new shows first.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredShows.map((show) => {
            const draft = drafts[show.show_id] ?? {
              standard: "",
              premium: "",
              vip: "",
            };

            const configured = isShowConfigured(show);
            const dirty = hasUnsavedChanges(show);

            return (
              <div
                key={show.show_id}
                className="p-5 rounded-3xl bg-[#161822] border border-purple-950/50 hover:border-purple-800/60 transition-all flex flex-col xl:flex-row xl:items-center justify-between gap-6"
              >
                <div className="flex items-start sm:items-center gap-4 min-w-0">
                  <img
                    src={show.event_image}
                    alt={show.event_name}
                    className="w-16 h-24 rounded-xl object-cover border border-[#23263b] shrink-0 bg-[#0c0d12]"
                  />

                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold text-white truncate">
                        {show.event_name}
                      </h2>
                      <span className="px-2 py-0.5 rounded-md bg-purple-950/70 border border-purple-800/40 text-purple-300 text-[10px] font-semibold">
                        {show.language}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#0c0d12] border border-[#23263b] text-gray-400 text-[10px] font-mono">
                        {show.min_age}+ • {show.event_duration}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400">
                      <span className="flex items-center gap-1.5 text-gray-300 font-medium">
                        <FiMonitor className="w-3.5 h-3.5 text-purple-400" />
                        {show.screen_name}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <FiCalendar className="w-3.5 h-3.5 text-purple-400" />
                        {formatShowDate(show.show_date)}
                      </span>
                      <span className="flex items-center gap-1.5 font-mono">
                        <FiClock className="w-3.5 h-3.5 text-purple-400" />
                        {formatStartTime(show.start_time)}
                      </span>
                    </div>

                    <div className="pt-1">
                      {configured ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400">
                          <FiCheckCircle className="w-3.5 h-3.5" />
                          Pricing active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-400">
                          <FiAlertCircle className="w-3.5 h-3.5" />
                          Pricing not set
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 shrink-0">
                  <div className="grid grid-cols-3 gap-3">
                    {(
                      [
                        { key: "standard", label: "Standard", color: "purple" },
                        { key: "premium", label: "Premium", color: "indigo" },
                        { key: "vip", label: "VIP", color: "amber" },
                      ] as const
                    ).map(({ key, label, color }) => (
                      <div key={key}>
                        <label
                          className={`block text-[11px] font-semibold text-${color}-300 mb-1`}
                        >
                          {label} (₹)
                        </label>
                        <input
                          type="number"
                          min="1"
                          step="1"
                          placeholder="Price"
                          value={draft[key]}
                          onChange={(e) =>
                            handlePriceChange(show.show_id, key, e.target.value)
                          }
                          className="w-full sm:w-28 bg-[#0c0d12] border border-[#38304e] focus:border-purple-500 rounded-xl px-3 py-2 text-xs font-mono text-white outline-none transition-colors"
                        />
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSave(show)}
                    disabled={
                      !dirty ||
                      !draft.standard ||
                      !draft.premium ||
                      !draft.vip ||
                      [draft.standard, draft.premium, draft.vip].some(
                        (price) =>
                          !Number.isFinite(Number(price)) || Number(price) <= 0,
                      )
                    }
                    className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all h-[34px] bg-purple-600 hover:bg-purple-700 text-white disabled:bg-[#0c0d12] disabled:border disabled:border-[#23263b] disabled:text-gray-500 disabled:cursor-not-allowed"
                  >
                    <FiSave className="w-3.5 h-3.5" />
                    Save
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SetPricingPage;
