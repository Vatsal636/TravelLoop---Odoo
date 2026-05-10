"use client";

import { useState, useMemo } from "react";
import type { CityType } from "@/types";
import { getCostLevel } from "@/lib/constants";
import { CostBadge, CostRangeText } from "@/components/shared/cost-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/shared/page-header";
import {
  MapPin, Star, Search, SlidersHorizontal, Filter, X,
  TrendingUp, Sparkles, IndianRupee, Globe, Compass,
} from "lucide-react";

interface CityWithCount extends CityType {
  _count: { activities: number };
}

interface CitiesClientProps {
  cities: CityWithCount[];
}



// Sort options
const SORT_OPTIONS = [
  { value: "popularity", label: "Most Popular" },
  { value: "name", label: "A → Z" },
  { value: "cost-low", label: "Cost: Low → High" },
  { value: "cost-high", label: "Cost: High → Low" },
  { value: "activities", label: "Most Activities" },
];

export function CitiesClient({ cities }: CitiesClientProps) {
  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("");
  const [maxCost, setMaxCost] = useState("");
  const [sortBy, setSortBy] = useState("popularity");
  const [showFilters, setShowFilters] = useState(false);

  // Derive unique countries from data
  const countries = useMemo(() => {
    const set = new Set(cities.map((c) => c.country));
    return Array.from(set).sort();
  }, [cities]);

  // Active filter count
  const activeFilterCount = [
    country && country !== "ALL" ? country : "",
    maxCost && maxCost !== "ALL" ? maxCost : "",
  ].filter(Boolean).length;

  // Filter & sort
  const filteredCities = useMemo(() => {
    return cities
      .filter((c) => {
        if (search && !c.name.toLowerCase().includes(search.toLowerCase()) &&
            !c.country.toLowerCase().includes(search.toLowerCase())) return false;
        if (country && country !== "ALL" && c.country !== country) return false;
        if (maxCost && maxCost !== "ALL" && c.costIndex > Number(maxCost)) return false;
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "name": return a.name.localeCompare(b.name);
          case "cost-low": return a.costIndex - b.costIndex;
          case "cost-high": return b.costIndex - a.costIndex;
          case "activities": return b._count.activities - a._count.activities;
          default: return b.popularity - a.popularity;
        }
      });
  }, [cities, search, country, maxCost, sortBy]);

  const clearFilters = () => {
    setSearch("");
    setCountry("");
    setMaxCost("");
    setSortBy("popularity");
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Explore Cities"
        description={`${cities.length} destinations to discover`}
        action={
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Compass className="h-4 w-4" />
            <span>{filteredCities.length} shown</span>
          </div>
        }
      />

      {/* Search & Filter Bar */}
      <div className="space-y-3 mb-6">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search cities or countries..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button
            variant={showFilters ? "default" : "outline"}
            size="icon"
            className="shrink-0 relative"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal className="h-4 w-4" />
            {activeFilterCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-primary text-[10px] text-white flex items-center justify-center font-bold shadow-sm">
                {activeFilterCount}
              </span>
            )}
          </Button>
        </div>

        {/* Advanced Filters (collapsible) */}
        {showFilters && (
          <div className="animate-fade-in bg-muted/40 rounded-xl p-4 space-y-3 border">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Filter className="h-3 w-3" /> Filters
              </span>
              {activeFilterCount > 0 && (
                <button
                  className="text-xs text-primary hover:underline cursor-pointer"
                  onClick={clearFilters}
                >
                  Clear all
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Country */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Country</Label>
                <Select value={country} onValueChange={setCountry}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue placeholder="All countries" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All countries</SelectItem>
                    {countries.map((c) => (
                      <SelectItem key={c} value={c}>
                        <span className="flex items-center gap-2">
                          <Globe className="h-3 w-3" />
                          {c}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {/* Max Cost Index */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Max Budget Level</Label>
                <Select value={maxCost} onValueChange={setMaxCost}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue placeholder="Any budget" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Any budget</SelectItem>
                    <SelectItem value="1">₹ Budget — ₹1k–₹3k/day</SelectItem>
                    <SelectItem value="2">₹₹ Moderate — ₹3k–₹7k/day</SelectItem>
                    <SelectItem value="3">₹₹₹ Expensive — ₹7k–₹15k/day</SelectItem>
                    <SelectItem value="4">₹₹₹₹ Premium — ₹15k+/day</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {/* Sort */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Sort by</Label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SORT_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}

        {/* Quick Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          <button
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              !maxCost || maxCost === "ALL" ? "bg-primary text-white shadow-sm" : "bg-muted hover:bg-muted/80"
            }`}
            onClick={() => setMaxCost("")}
          >
            All Budgets
          </button>
          <button
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
              maxCost === "2" ? "bg-emerald-600 text-white shadow-sm" : "bg-muted hover:bg-muted/80"
            }`}
            onClick={() => setMaxCost(maxCost === "2" ? "" : "2")}
          >
            💰 Budget Friendly
          </button>
          <button
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
              maxCost === "4" ? "bg-amber-600 text-white shadow-sm" : "bg-muted hover:bg-muted/80"
            }`}
            onClick={() => setMaxCost(maxCost === "4" ? "" : "4")}
          >
            ✨ Premium
          </button>
          {countries.length > 1 && countries.slice(0, 3).map((c) => (
            <button
              key={c}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                country === c ? "bg-blue-600 text-white shadow-sm" : "bg-muted hover:bg-muted/80"
              }`}
              onClick={() => setCountry(country === c ? "" : c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filteredCities.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <MapPin className="h-8 w-8 text-muted-foreground/50" />
          </div>
          <p className="text-base font-medium mb-1">No cities found</p>
          <p className="text-sm text-muted-foreground max-w-[320px] mb-4">
            Try adjusting your search or filters to discover more destinations.
          </p>
          {(search || activeFilterCount > 0) && (
            <Button variant="outline" size="sm" className="gap-1.5" onClick={clearFilters}>
              <X className="h-3.5 w-3.5" /> Clear all filters
            </Button>
          )}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 stagger-children">
          {filteredCities.map((city) => {
            return (
              <Card key={city.id} className="card-hover overflow-hidden group">
                {/* Image */}
                <div className="relative h-40 overflow-hidden bg-muted">
                  {city.imageUrl ? (
                    <img
                      src={city.imageUrl}
                      alt={city.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <MapPin className="h-10 w-10 text-muted-foreground/30" />
                    </div>
                  )}
                  {/* Overlay gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                  {/* Floating badges */}
                  <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                    {city.popularity >= 5 && (
                      <Badge className="bg-amber-500/90 text-white border-0 text-[10px] shadow-sm gap-1">
                        <TrendingUp className="h-3 w-3" /> Popular
                      </Badge>
                    )}
                    {city.costIndex <= 2 && (
                      <Badge className="bg-emerald-500/90 text-white border-0 text-[10px] shadow-sm gap-1">
                        <IndianRupee className="h-3 w-3" /> Budget Friendly
                      </Badge>
                    )}
                    {city.costIndex >= 4 && (
                      <Badge className="bg-purple-500/90 text-white border-0 text-[10px] shadow-sm gap-1">
                        <Sparkles className="h-3 w-3" /> Premium
                      </Badge>
                    )}
                  </div>

                  {/* City name on image */}
                  <div className="absolute bottom-2.5 left-3 right-3">
                    <h3 className="text-white font-bold text-lg leading-tight drop-shadow-md">{city.name}</h3>
                    <p className="text-white/80 text-xs">{city.country}</p>
                  </div>
                </div>

                {/* Card Body */}
                <CardContent className="p-4 space-y-3">
                  {/* Stars & Cost */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1" title={`Popularity: ${city.popularity}/5`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < city.popularity ? "text-amber-400 fill-amber-400" : "text-muted"
                          }`}
                        />
                      ))}
                    </div>
                    <CostBadge costIndex={city.costIndex} />
                  </div>

                  {/* Daily budget range */}
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <IndianRupee className="h-3 w-3" />
                    <CostRangeText costIndex={city.costIndex} />
                  </div>

                  {/* Activities count */}
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Compass className="h-3.5 w-3.5" />
                      {city._count.activities} {city._count.activities === 1 ? "activity" : "activities"}
                    </span>
                    {city.countryCode && (
                      <span className="uppercase text-[10px] font-medium tracking-wider text-muted-foreground/70">
                        {city.countryCode}
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
