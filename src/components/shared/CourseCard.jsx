import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Clock, BarChart3, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const CATEGORY_LABELS = {
  web_development: "Web Development",
  mobile_development: "Mobile Dev",
  data_science: "Data Science",
  machine_learning: "Machine Learning",
  design: "Design",
  business: "Business",
  marketing: "Marketing",
  photography: "Photography",
  music: "Music",
  other: "Other",
};

const DIFFICULTY_COLORS = {
  beginner: "bg-green-100 text-green-700",
  intermediate: "bg-yellow-100 text-yellow-700",
  advanced: "bg-red-100 text-red-700",
};

export default function CourseCard({ course, moduleCount, enrolled, progress }) {
  return (
    <Link
      to={createPageUrl(`CourseDetail?id=${course.id}`)}
      className="group block bg-white rounded-2xl overflow-hidden border border-slate-200/60 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-100/50 transition-all duration-300"
    >
      {/* Thumbnail */}
      <div className="relative aspect-video bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden">
        {course.thumbnail_url ? (
          <img
            src={course.thumbnail_url}
            alt={course.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-cyan-400">
            <BookOpen className="w-12 h-12 text-white/80" />
          </div>
        )}
        {enrolled && (
          <div className="absolute top-3 right-3">
            <Badge className="bg-blue-600 text-white text-xs">Enrolled</Badge>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="flex items-center gap-2 mb-2.5">
          <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">
            {CATEGORY_LABELS[course.category] || course.category}
          </span>
          {course.difficulty && (
            <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${DIFFICULTY_COLORS[course.difficulty]}`}>
              {course.difficulty}
            </span>
          )}
        </div>

        <h3 className="font-semibold text-slate-900 text-base leading-snug mb-1.5 group-hover:text-blue-700 transition-colors line-clamp-2">
          {course.title}
        </h3>
        <p className="text-sm text-slate-500 line-clamp-2 mb-3">
          {course.short_description || course.description}
        </p>

        <div className="flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-3">
            {course.estimated_hours && (
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {course.estimated_hours}h
              </span>
            )}
            {moduleCount !== undefined && (
              <span className="flex items-center gap-1">
                <BarChart3 className="w-3.5 h-3.5" />
                {moduleCount} modules
              </span>
            )}
          </div>
          {course.instructor_name && (
            <span className="font-medium text-slate-500">{course.instructor_name}</span>
          )}
        </div>

        {/* Progress bar for enrolled courses */}
        {enrolled && progress !== undefined && (
          <div className="mt-3 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-500">Progress</span>
              <span className="font-semibold text-blue-600">{Math.round(progress)}%</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}