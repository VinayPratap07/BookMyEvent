function EmptyPricingState() {
  return (
    <div className="p-12 rounded-3xl bg-[#161822] border border-purple-950/50 text-center space-y-2">
      <p className="text-sm font-semibold text-gray-300">
        No matching shows found
      </p>

      <p className="text-xs text-gray-500">
        Adjust your search filter or schedule new shows first.
      </p>
    </div>
  );
}

export default EmptyPricingState;
