const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ChevronLeft, ChevronDown, ChevronUp, CheckCircle2, Circle,
  Play, FileText, HelpCircle, FileDown, ArrowLeft, ArrowRight,
  Menu, X, GraduationCap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import LessonVideo from "@/components/learn/LessonVideo";
import LessonReading from "@/components/learn/LessonReading";
import LessonQuiz from "@/components/learn/LessonQuiz";
import LessonPdf from "@/components/learn/LessonPdf";

const LESSON_ICONS = { video: Play, reading: FileText, quiz: HelpCircle, pdf: FileDown };

export default function Learn() {
  const params = new URLSearchParams(window.location.search);
  const courseId = params.get("courseId");
  const lessonId = params.get("lessonId");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedModules, setExpandedModules] = useState({});

  useEffect(() => {
    db.auth.me().then(setUser).catch(() => navigate(createPageUrl("Home")));
  }, []);

  const { data: course } = useQuery({
    queryKey: ["course", courseId],
    queryFn: () => db.entities.Course.filter({ id: courseId }),
    select: (d) => d[0],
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

  const { data: progressList = [] } = useQuery({
    queryKey: ["progress", courseId, user?.id],
    queryFn: () => db.entities.LessonProgress.filter({ course_id: courseId, user_id: user?.id }),
    enabled: !!courseId && !!user?.id,
  });

  const { data: enrollment } = useQuery({
    queryKey: ["enrollment", courseId, user?.id],
    queryFn: () => db.entities.Enrollment.filter({ course_id: courseId, user_id: user?.id }),
    select: (d) => d[0],
    enabled: !!courseId && !!user?.id,
  });

  const completedSet = new Set(progressList.filter(p => p.completed).map(p => p.lesson_id));
  const sortedModules = [...modules].sort((a, b) => a.order - b.order);
  
  const lessonsByModule = useMemo(() => {
    const map = {};
    lessons.forEach(l => {
      map[l.module_id] = map[l.module_id] || [];
      map[l.module_id].push(l);
    });
    Object.values(map).forEach(arr => arr.sort((a, b) => a.order - b.order));
    return map;
  }, [lessons]);

  // Flat ordered list of all lessons
  const allLessonsOrdered = useMemo(() => {
    return sortedModules.flatMap(m => lessonsByModule[m.id] || []);
  }, [sortedModules, lessonsByModule]);

  const currentLesson = lessons.find(l => l.id === lessonId);
  const currentIndex = allLessonsOrdered.findIndex(l => l.id === lessonId);
  const prevLesson = currentIndex > 0 ? allLessonsOrdered[currentIndex - 1] : null;
  const nextLesson = currentIndex < allLessonsOrdered.length - 1 ? allLessonsOrdered[currentIndex + 1] : null;

  // Auto-expand module containing current lesson
  useEffect(() => {
    if (currentLesson) {
      setExpandedModules(prev => ({ ...prev, [currentLesson.module_id]: true }));
    }
  }, [currentLesson]);

  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const completeMutation = useMutation({
    mutationFn: async () => {
      const existing = progressList.find(p => p.lesson_id === lessonId);
      if (existing) {
        await db.entities.LessonProgress.update(existing.id, { completed: true });
      } else {
        await db.entities.LessonProgress.create({
          user_id: user.id,
          lesson_id: lessonId,
          course_id: courseId,
          completed: true,
        });
      }
      const newCompleted = completedSet.size + (completedSet.has(lessonId) ? 0 : 1);
      const progressPct = lessons.length > 0 ? Math.round((newCompleted / lessons.length) * 100) : 0;
      if (enrollment) {
        await db.entities.Enrollment.update(enrollment.id, {
          progress_percent: progressPct,
          ...(progressPct === 100 ? { status: "completed", completed_at: new Date().toISOString() } : {}),
        });
      }
      return { progressPct };
    },
    onSuccess: ({ progressPct }) => {
      queryClient.invalidateQueries({ queryKey: ["progress"] });
      queryClient.invalidateQueries({ queryKey: ["enrollment"] });

      showToast(progressPct === 100 ? "🎉 Course complete! Congratulations!" : "✅ Lesson marked as complete!");
      if (nextLesson) {
        setTimeout(() => {
          navigate(createPageUrl(`Learn?courseId=${courseId}&lessonId=${nextLesson.id}`));
        }, 1200);
      }
    },
  });

  const handleComplete = () => {
    if (!completedSet.has(lessonId)) {
      completeMutation.mutate();
    }
  };

  const goToLesson = (lesson) => {
    navigate(createPageUrl(`Learn?courseId=${courseId}&lessonId=${lesson.id}`));
  };

  const totalLessons = lessons.length;
  const completedCount = completedSet.size;
  const progressPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  if (!currentLesson) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Skeleton className="h-64 w-96 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Toast */}
      {toast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-green-600 text-white px-6 py-3 rounded-xl shadow-lg text-sm font-medium animate-bounce">
          {toast.msg}
        </div>
      )}
      {/* Top Bar */}
      <div className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 flex-shrink-0 z-40">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
            aria-label={sidebarOpen ? "Close course menu" : "Open course menu"}
          >
            <Menu className="w-5 h-5" />
          </button>
          <button
            onClick={() => navigate(createPageUrl(`CourseDetail?id=${courseId}`))}
            className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none rounded"
            aria-label="Back to course"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:block">{course?.title || "Back to course"}</span>
          </button>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-sm text-slate-500">
            <span className="font-medium">{completedCount}/{totalLessons} lessons</span>
            <div className="w-28 h-2 bg-slate-100 rounded-full overflow-hidden" role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100} aria-label="Course progress">
              <div
                className="h-full bg-blue-500 rounded-full transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="font-semibold text-blue-600">{progressPct}%</span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className={`
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          fixed lg:relative z-30 w-80 h-[calc(100vh-3.5rem)] bg-white border-r border-slate-200
          overflow-y-auto transition-transform duration-200 flex-shrink-0
        `}>
          {/* Mobile close */}
          <button
            className="lg:hidden absolute top-3 right-3 p-1 rounded hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close course menu"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="p-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-900 text-sm truncate">{course?.title}</h3>
            <div className="mt-2.5 flex items-center gap-2">
              <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden" role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100} aria-label="Overall course progress">
                <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${progressPct}%` }} />
              </div>
              <span className="text-xs font-semibold text-blue-600 w-8 text-right">{progressPct}%</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">{completedCount} of {totalLessons} lessons completed</p>
          </div>

          <nav className="py-2" aria-label="Course curriculum">
            {sortedModules.map((mod, i) => {
              const modLessons = lessonsByModule[mod.id] || [];
              const isExpanded = expandedModules[mod.id] ?? i === 0;
              const modCompleted = modLessons.filter(l => completedSet.has(l.id)).length;
              const modDuration = modLessons.reduce((sum, l) => sum + (l.duration_minutes || 0), 0);

              return (
                <div key={mod.id} className="border-b border-slate-100 last:border-0">
                  <button
                    className="w-full flex items-start justify-between px-4 py-3.5 hover:bg-slate-50 text-left focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 focus-visible:outline-none"
                    onClick={() => setExpandedModules(prev => ({ ...prev, [mod.id]: !prev[mod.id] }))}
                    aria-expanded={isExpanded}
                  >
                    <div className="flex-1 min-w-0 pr-2">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Module {i + 1}</p>
                      <p className="text-sm font-semibold text-slate-800 leading-snug">{mod.title}</p>
                      <p className="text-xs text-slate-400 mt-1">
                        {modCompleted}/{modLessons.length} done
                        {modDuration > 0 && <span> · {modDuration} min</span>}
                      </p>
                    </div>
                    <div className="flex-shrink-0 mt-1">
                      {isExpanded
                        ? <ChevronUp className="w-4 h-4 text-slate-400" />
                        : <ChevronDown className="w-4 h-4 text-slate-400" />}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="pb-2">
                      {modLessons.map((lesson, lIndex) => {
                        const isActive = lesson.id === lessonId;
                        const isComplete = completedSet.has(lesson.id);
                        const Icon = LESSON_ICONS[lesson.type] || FileText;
                        const lessonNum = `${i + 1}.${lIndex + 1}`;

                        const typeColors = {
                          video: "text-blue-500",
                          reading: "text-purple-500",
                          quiz: "text-amber-500",
                          pdf: "text-rose-500",
                        };

                        return (
                          <button
                            key={lesson.id}
                            onClick={() => { goToLesson(lesson); setSidebarOpen(false); }}
                            aria-current={isActive ? "page" : undefined}
                            className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 focus-visible:outline-none
                              ${isActive ? "bg-blue-50 border-r-[3px] border-blue-600" : "hover:bg-slate-50"}`}
                          >
                            {/* Complete indicator */}
                            <div className="mt-0.5 flex-shrink-0">
                              {isComplete
                                ? <CheckCircle2 className="w-4 h-4 text-emerald-500" aria-label="Completed" />
                                : <Circle className="w-4 h-4 text-slate-300" aria-label="Not completed" />}
                            </div>
                            {/* Text */}
                            <div className="flex-1 min-w-0">
                              <p className={`text-xs font-semibold mb-0.5 ${isActive ? "text-blue-600" : "text-slate-400"}`}>
                                {lessonNum}
                              </p>
                              <p className={`text-sm leading-snug truncate font-medium ${isActive ? "text-blue-700" : isComplete ? "text-slate-500" : "text-slate-700"}`}>
                                {lesson.title}
                              </p>
                              <div className="flex items-center gap-1.5 mt-1">
                                <Icon className={`w-3 h-3 flex-shrink-0 ${typeColors[lesson.type] || "text-slate-400"}`} aria-hidden="true" />
                                <span className={`text-xs capitalize ${typeColors[lesson.type] || "text-slate-400"}`}>{lesson.type}</span>
                                {lesson.duration_minutes > 0 && (
                                  <span className="text-xs text-slate-400">· {lesson.duration_minutes} min</span>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Overlay for mobile sidebar */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/20 z-20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto bg-slate-50">
          <div className="max-w-4xl mx-auto px-4 sm:px-10 py-10">

            {/* Lesson Header */}
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-3">
                {(() => {
                  const typeConfig = {
                    video: { label: "Video", color: "bg-blue-100 text-blue-700" },
                    reading: { label: "Reading", color: "bg-purple-100 text-purple-700" },
                    quiz: { label: "Quiz", color: "bg-amber-100 text-amber-700" },
                    pdf: { label: "PDF", color: "bg-rose-100 text-rose-700" },
                  };
                  const t = typeConfig[currentLesson.type] || { label: currentLesson.type, color: "bg-slate-100 text-slate-600" };
                  return (
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wide ${t.color}`}>
                      {t.label}
                    </span>
                  );
                })()}
                {currentLesson.duration_minutes && (
                  <span className="text-xs text-slate-400 font-medium">{currentLesson.duration_minutes} min</span>
                )}
                {completedSet.has(lessonId) && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                    <CheckCircle2 className="w-3 h-3" /> Completed
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">{currentLesson.title}</h1>
              <div className="mt-4 border-b border-slate-200" />
            </div>

            {/* Content */}
            <div className="mb-10">
              {currentLesson.type === "video" && <LessonVideo content={currentLesson.content} />}
              {currentLesson.type === "reading" && <LessonReading content={currentLesson.content} />}
              {currentLesson.type === "quiz" && (
                <LessonQuiz
                  questions={currentLesson.quiz_questions || []}
                  onComplete={handleComplete}
                  isCompleted={completedSet.has(lessonId)}
                />
              )}
              {currentLesson.type === "pdf" && <LessonPdf content={currentLesson.content} />}
            </div>

            {/* Complete & Navigate */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
              {currentLesson.type !== "quiz" ? (
                <Button
                  variant={completedSet.has(lessonId) ? "outline" : "default"}
                  className={`h-11 px-6 rounded-xl font-semibold ${completedSet.has(lessonId) ? "text-emerald-600 border-emerald-200 bg-emerald-50" : "bg-blue-600 hover:bg-blue-700"}`}
                  onClick={handleComplete}
                  disabled={completedSet.has(lessonId) || completeMutation.isPending}
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  {completedSet.has(lessonId) ? "Lesson Completed" : "Mark as Complete"}
                </Button>
              ) : <div />}
              <div className="flex gap-3">
                {prevLesson && (
                  <Button variant="outline" onClick={() => goToLesson(prevLesson)} className="h-11 px-5 rounded-xl">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Previous
                  </Button>
                )}
                {nextLesson && (
                  <Button className="bg-blue-600 hover:bg-blue-700 h-11 px-5 rounded-xl" onClick={() => goToLesson(nextLesson)}>
                    Next Lesson <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}