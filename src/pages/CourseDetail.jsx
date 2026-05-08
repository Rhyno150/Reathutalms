const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Clock, BarChart3, BookOpen, Play, FileText, HelpCircle,
  ChevronDown, ChevronUp, CheckCircle2, ArrowRight, User, FileDown
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import PaystackCheckout from "@/components/shared/PaystackCheckout";

const LESSON_ICONS = {
  video: Play,
  reading: FileText,
  quiz: HelpCircle,
  pdf: FileDown,
};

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

export default function CourseDetail() {
  const params = new URLSearchParams(window.location.search);
  const courseId = params.get("id");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [expandedModules, setExpandedModules] = useState({});

  useEffect(() => {
    db.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: course, isLoading: courseLoading } = useQuery({
    queryKey: ["course", courseId],
    queryFn: () => db.entities.Course.filter({ id: courseId }),
    select: (data) => data[0],
    enabled: !!courseId,
  });

  const { data: modules = [] } = useQuery({
    queryKey: ["modules", courseId],
    queryFn: () => db.entities.Module.filter({ course_id: courseId }),
    enabled: !!courseId,
  });

  const { data: lessons = [] } = useQuery({
    queryKey: ["lessons", courseId],
    queryFn: () => db.entities.Lesson.filter({ course_id: courseId }),
    enabled: !!courseId,
  });

  const { data: enrollment } = useQuery({
    queryKey: ["enrollment", courseId, user?.id],
    queryFn: () => db.entities.Enrollment.filter({ course_id: courseId, user_id: user?.id }),
    select: (data) => data[0],
    enabled: !!courseId && !!user?.id,
  });

  const { data: progressList = [] } = useQuery({
    queryKey: ["progress", courseId, user?.id],
    queryFn: () => db.entities.LessonProgress.filter({ course_id: courseId, user_id: user?.id }),
    enabled: !!courseId && !!user?.id,
  });

  const enrollMutation = useMutation({
    mutationFn: () => db.entities.Enrollment.create({
      user_id: user.id,
      course_id: courseId,
      status: "active",
      progress_percent: 0,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enrollment"] });
    },
  });

  const sortedModules = [...modules].sort((a, b) => a.order - b.order);
  const lessonsByModule = lessons.reduce((acc, l) => {
    acc[l.module_id] = acc[l.module_id] || [];
    acc[l.module_id].push(l);
    return acc;
  }, {});

  const completedSet = new Set(progressList.filter(p => p.completed).map(p => p.lesson_id));
  const totalLessons = lessons.length;
  const completedCount = completedSet.size;
  const totalDuration = lessons.reduce((sum, l) => sum + (l.duration_minutes || 0), 0);

  const toggleModule = (id) => {
    setExpandedModules((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleEnroll = () => {
    if (!user) {
      db.auth.redirectToLogin();
      return;
    }
    enrollMutation.mutate();
  };

  const handleStartLearning = () => {
    const firstModule = sortedModules[0];
    if (!firstModule) return;
    const firstLesson = (lessonsByModule[firstModule.id] || []).sort((a, b) => a.order - b.order)[0];
    if (firstLesson) {
      navigate(createPageUrl(`Learn?courseId=${courseId}&lessonId=${firstLesson.id}`));
    }
  };

  if (courseLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <Skeleton className="h-64 w-full rounded-2xl" />
        <Skeleton className="h-8 w-96" />
        <Skeleton className="h-4 w-full max-w-2xl" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center">
        <h2 className="text-xl font-semibold text-slate-900">Course not found</h2>
      </div>
    );
  }

  return (
    <div>
      {/* Hero */}
      <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-sm font-medium text-cyan-300 bg-cyan-500/10 px-3 py-1 rounded-full">
                  {CATEGORY_LABELS[course.category] || course.category}
                </span>
                {course.difficulty && (
                  <Badge variant="outline" className="border-slate-500 text-slate-300 capitalize">
                    {course.difficulty}
                  </Badge>
                )}
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4">{course.title}</h1>
              <p className="text-slate-300 text-lg leading-relaxed mb-6">{course.description}</p>

              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-400">
                {course.instructor_name && (
                  <span className="flex items-center gap-1.5">
                    <User className="w-4 h-4" />
                    {course.instructor_name}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" />
                  {totalLessons} lessons
                </span>
                {totalDuration > 0 && (
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    {Math.round(totalDuration / 60)}h {totalDuration % 60}m
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <BarChart3 className="w-4 h-4" />
                  {sortedModules.length} modules
                </span>
              </div>
            </div>

            {/* Enrollment Card */}
            <div className="bg-white rounded-2xl p-6 shadow-xl self-start">
              {course.thumbnail_url ? (
                <img src={course.thumbnail_url} alt="" className="w-full aspect-video rounded-xl object-cover mb-5" />
              ) : (
                <div className="w-full aspect-video rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center mb-5">
                  <BookOpen className="w-12 h-12 text-white/80" />
                </div>
              )}

              {/* Price display */}
              {!enrollment && (
                <div className="text-center mb-4">
                  {course.price > 0 ? (
                    <div>
                      <div className="text-3xl font-bold text-slate-900">
                        {course.currency || "GHS"} {course.price.toFixed(2)}
                      </div>
                      <p className="text-sm text-slate-500 mt-1">One-time payment · Lifetime access</p>
                    </div>
                  ) : (
                    <div>
                      <div className="text-3xl font-bold text-green-600">Free</div>
                      <p className="text-sm text-slate-500 mt-1">Full lifetime access</p>
                    </div>
                  )}
                </div>
              )}

              {enrollment ? (
                <div>
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-slate-500">Your progress</span>
                      <span className="font-semibold text-blue-600">
                        {totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transition-all"
                        style={{ width: `${totalLessons > 0 ? (completedCount / totalLessons) * 100 : 0}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{completedCount} of {totalLessons} lessons completed</p>
                  </div>
                  <Button
                    className="w-full bg-blue-600 hover:bg-blue-700 h-12 text-base"
                    onClick={handleStartLearning}
                  >
                    Continue Learning <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              ) : (
                <div>
                  {course.price > 0 ? (
                    user ? (
                      <PaystackCheckout
                        course={course}
                        user={user}
                        onSuccess={() => enrollMutation.mutate()}
                      />
                    ) : (
                      <Button
                        className="w-full bg-blue-600 hover:bg-blue-700 h-12 text-base"
                        onClick={() => db.auth.redirectToLogin()}
                      >
                        Sign In to Enroll
                      </Button>
                    )
                  ) : (
                    <Button
                      className="w-full bg-blue-600 hover:bg-blue-700 h-12 text-base"
                      onClick={handleEnroll}
                      disabled={enrollMutation.isPending}
                    >
                      {enrollMutation.isPending ? "Enrolling..." : "Enroll Now — Free"}
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Curriculum */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <h2 className="text-2xl font-bold text-slate-900 mb-6">Course Curriculum</h2>
        <div className="space-y-3">
          {sortedModules.map((mod, i) => {
            const modLessons = (lessonsByModule[mod.id] || []).sort((a, b) => a.order - b.order);
            const isExpanded = expandedModules[mod.id] !== undefined ? expandedModules[mod.id] : i === 0;
            const modCompleted = modLessons.filter(l => completedSet.has(l.id)).length;
            
            return (
              <div key={mod.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <button
                  className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-50 transition-colors"
                  onClick={() => toggleModule(mod.id)}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-sm font-bold">
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="font-semibold text-slate-900">{mod.title}</h3>
                      <p className="text-sm text-slate-500 mt-0.5">
                        {modLessons.length} lessons
                        {enrollment && ` · ${modCompleted}/${modLessons.length} completed`}
                      </p>
                    </div>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400" />
                  )}
                </button>

                {isExpanded && (
                  <div className="border-t border-slate-100">
                    {modLessons.map((lesson) => {
                      const Icon = LESSON_ICONS[lesson.type] || FileText;
                      const isComplete = completedSet.has(lesson.id);

                      return (
                        <div
                          key={lesson.id}
                          className={`flex items-center gap-3 px-5 py-3.5 border-b border-slate-50 last:border-0 ${
                            enrollment ? "cursor-pointer hover:bg-slate-50" : ""
                          }`}
                          onClick={() => {
                            if (enrollment) {
                              navigate(createPageUrl(`Learn?courseId=${courseId}&lessonId=${lesson.id}`));
                            }
                          }}
                        >
                          {isComplete ? (
                            <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                          ) : (
                            <Icon className="w-5 h-5 text-slate-400 flex-shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-medium ${isComplete ? "text-slate-500" : "text-slate-800"}`}>
                              {lesson.title}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <span className="capitalize">{lesson.type}</span>
                            {lesson.duration_minutes && <span>· {lesson.duration_minutes} min</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Instructor */}
        {course.instructor_name && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Instructor</h2>
            <div className="bg-white rounded-xl border border-slate-200 p-6 flex items-start gap-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                {course.instructor_name[0]?.toUpperCase()}
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 text-lg">{course.instructor_name}</h3>
                {course.instructor_bio && (
                  <p className="text-slate-500 mt-1">{course.instructor_bio}</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}