import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import { FiSearch, FiX, FiUser } from "react-icons/fi";
import { HiTicket } from "react-icons/hi2";
import { Link } from "react-router-dom";
import { userAuth } from "../../API/UserApi";

interface NavbarProps {
  onSearch?: (query: string) => void;
  onCitySelect?: (city: string) => void;
}

function Navbar({ onSearch }: NavbarProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const { data } = useQuery({
    queryKey: ["UserAuth"],
    queryFn: userAuth,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  const isAuthenticated =
    data?.status === 200 && data?.data?.status === "Autharised";

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.(searchQuery.trim());
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    onSearch?.("");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-purple-100 bg-white shadow-xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand / Logo */}
        <Link to="/" className="flex shrink-0 items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-500 text-white">
            <HiTicket className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-800">
            BookMy<span className="text-purple-500">Event</span>
          </span>
        </Link>

        {/* Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="relative max-w-lg flex-1"
        >
          <FiSearch className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for movies, events, plays, sports and activities"
            className="w-full rounded-lg border border-slate-200 bg-purple-50/40 py-2 pr-8 pl-10 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-purple-400 focus:bg-white focus:ring-2 focus:ring-purple-100"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
              aria-label="Clear search"
            >
              <FiX className="h-4 w-4" />
            </button>
          )}
        </form>

        {/* Controls: City Dropdown & Auth */}
        <div className="flex shrink-0 items-center gap-3">
          {/* Auth State UI */}
          {isAuthenticated ? (
            <Link
              to="/account/profile"
              className="flex items-center gap-2 rounded-lg border border-purple-100 bg-purple-50/60 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-purple-200 hover:bg-purple-100/70"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-purple-500 text-white">
                <FiUser className="h-4 w-4" />
              </div>
              <span className="max-w-28 truncate">
                {data?.data?.name || data?.data?.user?.name || "Account"}
              </span>
            </Link>
          ) : (
            <Link
              to="/signup"
              className="rounded-lg bg-purple-500 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-purple-600 focus:ring-2 focus:ring-purple-200 focus:outline-none"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
