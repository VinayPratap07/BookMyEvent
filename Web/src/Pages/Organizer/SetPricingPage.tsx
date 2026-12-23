import { useEffect, useMemo, useState } from "react";

import ErrorState from "../../Components/Error";
import LoadingScreen from "../../Components/Loading";
import SuccessToast from "../../Components/SetPricing/SuccessMessage";

import PricingHeader from "../../Components/SetPricing/PricingHeader";
import PricingFilters, {
  type PricingFilter,
} from "../../Components/SetPricing/PricingFilter";
import EmptyPricingState from "../../Components/SetPricing/EmptyPricingState";
import ShowPricingCard from "../../Components/SetPricing/ShowPricingCard";

import { usePricing } from "../../Hooks/usePricing";

import type { ShowPricingItem } from "../../Types/PricingPage_Types";

import {
  createPriceDraft,
  createPricingPayload,
  EMPTY_PRICE_DRAFT,
  hasUnsavedChanges,
  isShowConfigured,
  isValidPriceDraft,
  type PriceDraft,
} from "../../Utils/Pricing";

function SetPricingPage() {
  // API and server state
  const {
    isLoading,
    error,
    shows = [],
    addPrices,
    isSuccess,
    isError,
  } = usePricing();

  // Local UI state
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<PricingFilter>("all");

  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const [lastSavedShow, setLastSavedShow] = useState<{
    id: string;
    name: string;
  } | null>(null);

  // Pricing draft management
  const [drafts, setDrafts] = useState<Record<string, PriceDraft>>({});

  // Initialize drafts using API pricing data
  useEffect(() => {
    setDrafts((prev) => {
      const next = { ...prev };

      shows.forEach((show: ShowPricingItem) => {
        if (!next[show.show_id]) {
          next[show.show_id] = createPriceDraft(show);
        }
      });

      return next;
    });
  }, [shows]);

  // Update individual pricing tier
  const handlePriceChange = (
    showId: string,
    tier: keyof PriceDraft,
    value: string,
  ) => {
    if (value !== "" && !/^\d*\.?\d*$/.test(value)) {
      return;
    }

    setDrafts((prev) => ({
      ...prev,
      [showId]: {
        ...(prev[showId] ?? EMPTY_PRICE_DRAFT),
        [tier]: value,
      },
    }));
  };

  // Draft helpers
  const getDraft = (showId: string) => drafts[showId] ?? EMPTY_PRICE_DRAFT;

  const isDirty = (show: ShowPricingItem) =>
    hasUnsavedChanges(show, drafts[show.show_id]);

  const isValid = (showId: string) => isValidPriceDraft(getDraft(showId));

  // Show success notification
  useEffect(() => {
    if (isSuccess && lastSavedShow) {
      setShowSuccessToast(true);
    }
  }, [isSuccess, lastSavedShow]);

  // Derived data
  const unpricedCount = useMemo(
    () =>
      shows.filter((show: ShowPricingItem) => !isShowConfigured(show)).length,
    [shows],
  );

  // Search and filter shows
  const filteredShows = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return shows.filter((show: ShowPricingItem) => {
      const matchesSearch =
        show.event_name.toLowerCase().includes(search) ||
        show.screen_name.toLowerCase().includes(search);

      if (!matchesSearch) return false;

      const configured = isShowConfigured(show);

      if (filterStatus === "priced") return configured;

      if (filterStatus === "unpriced") return !configured;

      return true;
    });
  }, [shows, searchTerm, filterStatus]);

  // Save pricing
  const handleSave = (show: ShowPricingItem) => {
    const draft = getDraft(show.show_id);

    if (!isValid(show.show_id) || !isDirty(show)) {
      return;
    }

    const payload = createPricingPayload(show.show_id, draft);

    setLastSavedShow({
      id: show.show_id,
      name: show.event_name,
    });

    setShowSuccessToast(false);

    addPrices(payload);
  };

  // Loading and error states
  if (isLoading) return <LoadingScreen />;

  if (error || isError) return <ErrorState />;

  return (
    <div className="w-full min-h-screen bg-[#0c0d12] text-gray-200 p-6 sm:p-8 font-sans space-y-8">
      {/* Success Notification */}
      <SuccessToast
        isOpen={showSuccessToast}
        title="Pricing Updated"
        message={`Tier rates saved for ${lastSavedShow?.name ?? "show"}.`}
        onClose={() => setShowSuccessToast(false)}
      />

      {/* Header */}
      <PricingHeader totalShows={shows.length} unpricedCount={unpricedCount} />

      {/* Search and Filters */}
      <PricingFilters
        searchTerm={searchTerm}
        filterStatus={filterStatus}
        onSearchChange={setSearchTerm}
        onFilterChange={setFilterStatus}
      />

      {/* Show List */}
      {filteredShows.length === 0 ? (
        <EmptyPricingState />
      ) : (
        <div className="space-y-4">
          {filteredShows.map((show: ShowPricingItem) => (
            <ShowPricingCard
              key={show.show_id}
              show={show}
              draft={getDraft(show.show_id)}
              isDirty={isDirty(show)}
              isValid={isValid(show.show_id)}
              onPriceChange={(tier, value) =>
                handlePriceChange(show.show_id, tier, value)
              }
              onSave={() => handleSave(show)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default SetPricingPage;
