const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState } from "react";

import { useQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import CourseCard from "@/components/shared/CourseCard";
import LoadingGrid from "@/components/shared/LoadingGrid";
import EmptyState from "@/components/shared/EmptyState";

const CATEGORIES = [
  { value: "all", label: "All Categories" },
  { value: "web_development", label: "Web Development" },
  { value: "mobile_development", label: "Mobile Dev" },
  { value: "data_science", label: "Data Science" },
  { value: "machine_learning", label: "Machine Learning" },
  { value: "design", label: "Design" },
  { value: "business", label: "Business" },
  { value: "marketing", label: "Marketing" },
  { value: "photography", label: "Photography" },
  { value: "music", label: "Music" },
  { value: "other", label: "Other" },
];

const DIFFICULTIES = [
  { value: "all", label: "All Levels" },
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

export default function Catalog() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [showFilters, setShowFilters] = useState(false);

  const { data: courses = [], isLoading } = useQuery({
    queryKey: ["courses"],
    queryFn: () => db.entities.Course.filter({ status: "published" }),
  });

  const { data: modules = [] } = useQuery({
    queryKey: ["all-modules"],
    queryFn: () => db.entities.Module.list(),
  });

  const moduleCountMap = modules.reduce((acc, m) => {
    acc[m.course_id] = (acc[m.course_id] || 0) + 1;
    return acc;
  }, {});

  const filtered = courses.filter((c) => {
    const matchSearch = !search || 
      c.title?.toLowerCase().includes(search.toLowerCase()) ||
      c.description?.toLowerCase().includes(search.toLowerCase()) ||
      c.instructor_name?.toLowerCase().includes(search.toLowerCase());
    const matchCategory = category === "all" || c.category === category;
    const matchDifficulty = difficulty === "all" || c.difficulty === difficulty;
    return matchSearch && matchCategory && matchDifficulty;
  });

  const hasActiveFilters = category !== "all" || difficulty !== "all" || search;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Course Catalog</h1>
        <p className="text-slate-500 mt-1">Discover courses that will help you grow</p>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search courses, topics, or instructors..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-11 bg-white"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="w-4 h-4 text-slate-400 hover:text-slate-600" />
            </button>
          )}
        </div>
        <Button
          variant="outline"
          className="h-11 sm:hidden"
          onClick={() => setShowFilters(!showFilters)}
        >
          <SlidersHorizontal className="w-4 h-4 mr-2" /> Filters
        </Button>
        <div className={`flex gap-3 ${showFilters ? "flex" : "hidden sm:flex"}`}>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-44 h-11 bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={difficulty} onValueChange={setDifficulty}>
            <SelectTrigger className="w-36 h-11 bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DIFFICULTIES.map((d) => (
                <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex items-center gap-2 mb-4 text-sm text-slate-500">
          <span>{filtered.length} course{filtered.length !== 1 ? "s" : ""} found</span>
          <button
            onClick={() => { setSearch(""); setCategory("all"); setDifficulty("all"); }}
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Results */}
      {isLoading ? (
        <LoadingGrid count={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No courses found"
          description="Try adjusting your search or filters"
          actionLabel="Clear filters"
          onAction={() => { setSearch(""); setCategory("all"); setDifficulty("all"); }}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              moduleCount={moduleCountMap[course.id] || 0}
            />
          ))}
        </div>
      )}
    </div>
  );
}