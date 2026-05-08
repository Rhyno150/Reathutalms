const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

import { useQuery } from "@tanstack/react-query";
import { BookOpen, Award, Clock, TrendingUp, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import CourseCard from "@/components/shared/CourseCard";
import LoadingGrid from "@/components/shared/LoadingGrid";
import EmptyState from "@/components/shared/EmptyState";

export default function StudentDashboard() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    db.auth.me().then(setUser).catch(() => db.auth.redirectToLogin());
  }, []);

  const { data: enrollments = [], isLoading: enrollLoading } = useQuery({
    queryKey: ["my-enrollments", user?.id],
    queryFn: () => db.entities.Enrollment.filter({ user_id: user?.id }),
    enabled: !!user?.id,
  });

  const { data: courses = [], isLoading: coursesLoading } = useQuery({
    queryKey: ["all-courses-student"],
    queryFn: () => db.entities.Course.list(),
    enabled: enrollments.length > 0,
  });

  const isLoading = enrollLoading || coursesLoading;
  const courseMap = Object.fromEntries(courses.map(c => [c.id, c]));
  
  const activeEnrollments = enrollments.filter(e => e.status === "active");
  const completedEnrollments = enrollments.filter(e => e.status === "completed");

  const stats = [
    { icon: BookOpen, label: "Enrolled", value: enrollments.length, color: "text-blue-600 bg-blue-50" },
    { icon: TrendingUp, label: "In Progress", value: activeEnrollments.length, color: "text-yellow-600 bg-yellow-50" },
    { icon: Award, label: "Completed", value: completedEnrollments.length, color: "text-green-600 bg-green-50" },
  ];

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">My Learning</h1>
        <p className="text-slate-500 mt-1">Welcome back, {user.full_name || "Learner"}!</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
              <div className="text-sm text-slate-500">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Active Courses */}
      {isLoading ? (
        <LoadingGrid count={3} />
      ) : enrollments.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses yet"
          description="Browse our catalog and enroll in your first course"
          actionLabel="Explore Courses"
          onAction={() => navigate(createPageUrl("Catalog"))}
        />
      ) : (
        <div>
          {activeEnrollments.length > 0 && (
            <div className="mb-10">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Continue Learning</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeEnrollments.map((enrollment) => {
                  const course = courseMap[enrollment.course_id];
                  if (!course) return null;
                  return (
                    <CourseCard
                      key={enrollment.id}
                      course={course}
                      enrolled
                      progress={enrollment.progress_percent || 0}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {completedEnrollments.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-slate-900 mb-4">Completed Courses</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {completedEnrollments.map((enrollment) => {
                  const course = courseMap[enrollment.course_id];
                  if (!course) return null;
                  return (
                    <CourseCard
                      key={enrollment.id}
                      course={course}
                      enrolled
                      progress={100}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}