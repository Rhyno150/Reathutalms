const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, Users, Award, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import CourseCard from "@/components/shared/CourseCard";
import LoadingGrid from "@/components/shared/LoadingGrid";

export default function Home() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    db.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: courses = [], isLoading } = useQuery({
    queryKey: ["featured-courses"],
    queryFn: () => db.entities.Course.filter({ status: "published" }, "-created_date", 6),
  });

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1920&q=80')] bg-cover bg-center opacity-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/50 to-transparent" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-24 sm:py-32 lg:py-40">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-1.5 mb-6">
              <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span className="text-cyan-300 text-sm font-medium">Start learning today</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              Unlock your
              <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent"> potential </span>
              with expert-led courses
            </h1>
            
            <p className="text-lg text-slate-300 mb-8 max-w-lg leading-relaxed">
              Gain in-demand skills with world-class instructors. Learn at your own pace, track your progress, and earn certificates.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link to={createPageUrl("Catalog")}>
                <Button size="lg" className="bg-blue-600 hover:bg-blue-500 text-white px-8 h-12 text-base">
                  Explore Courses
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              {!user && (
                <Button 
                  size="lg" 
                  variant="outline" 
                  onClick={() => db.auth.redirectToLogin()}
                  className="border-slate-600 text-slate-200 hover:bg-slate-800 h-12 text-base"
                >
                  Sign Up Free
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { icon: BookOpen, value: `${courses.length}+`, label: "Courses" },
              { icon: Users, value: "500+", label: "Students" },
              { icon: Play, value: "1000+", label: "Lessons" },
              { icon: Award, value: "100%", label: "Free Access" },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <stat.icon className="w-5 h-5 text-blue-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
                <div className="text-sm text-slate-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Featured Courses</h2>
            <p className="text-slate-500 mt-1">Start learning with our most popular courses</p>
          </div>
          <Link to={createPageUrl("Catalog")}>
            <Button variant="ghost" className="text-blue-600 hover:text-blue-700">
              View all <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <LoadingGrid count={3} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-blue-600 to-blue-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to start learning?</h2>
          <p className="text-blue-100 mb-8 max-w-md mx-auto">
            Join thousands of learners and start your journey today. It's completely free.
          </p>
          <Link to={createPageUrl("Catalog")}>
            <Button size="lg" className="bg-white text-blue-700 hover:bg-blue-50 px-8 h-12">
              Browse Courses
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} REATHUTA. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}