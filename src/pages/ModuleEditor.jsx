const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft, Plus, Pencil, Trash2, GripVertical, ChevronDown, ChevronUp,
  Play, FileText, HelpCircle, FileDown, Save, X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from "@/components/ui/alert-dialog";
import LessonForm from "@/components/admin/LessonForm";

const LESSON_ICONS = { video: Play, reading: FileText, quiz: HelpCircle, pdf: FileDown };

export default function ModuleEditor() {
  const params = new URLSearchParams(window.location.search);
  const courseId = params.get("courseId");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [expandedModules, setExpandedModules] = useState({});
  const [editingModule, setEditingModule] = useState(null);
  const [newModuleTitle, setNewModuleTitle] = useState("");
  const [showAddModule, setShowAddModule] = useState(false);
  const [editingLesson, setEditingLesson] = useState(null);
  const [addLessonToModule, setAddLessonToModule] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    db.auth.me().then((u) => {
      if (u.role !== "admin") navigate(createPageUrl("Home"));
    }).catch(() => db.auth.redirectToLogin());
  }, []);

  const { data: course } = useQuery({
    queryKey: ["course", courseId],
    queryFn: () => db.entities.Course.filter({ id: courseId }),
    select: (d) => d[0],
    enabled: !!courseId,
  });

  const { data: modules = [], isLoading: modulesLoading } = useQuery({
    queryKey: ["modules", courseId],
    queryFn: () => db.entities.Module.filter({ course_id: courseId }),
    enabled: !!courseId,
  });

  const { data: lessons = [] } = useQuery({
    queryKey: ["lessons", courseId],
    queryFn: () => db.entities.Lesson.filter({ course_id: courseId }),
    enabled: !!courseId,
  });

  const sortedModules = [...modules].sort((a, b) => a.order - b.order);
  const lessonsByModule = {};
  lessons.forEach(l => {
    lessonsByModule[l.module_id] = lessonsByModule[l.module_id] || [];
    lessonsByModule[l.module_id].push(l);
  });
  Object.values(lessonsByModule).forEach(arr => arr.sort((a, b) => a.order - b.order));

  const createModuleMutation = useMutation({
    mutationFn: (title) => db.entities.Module.create({
      title,
      course_id: courseId,
      order: modules.length + 1,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["modules"] });
      setNewModuleTitle("");
      setShowAddModule(false);
    },
  });

  const updateModuleMutation = useMutation({
    mutationFn: ({ id, title }) => db.entities.Module.update(id, { title }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["modules"] });
      setEditingModule(null);
    },
  });

  const deleteModuleMutation = useMutation({
    mutationFn: (id) => db.entities.Module.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["modules"] });
      setDeleteTarget(null);
    },
  });

  const deleteLessonMutation = useMutation({
    mutationFn: (id) => db.entities.Lesson.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lessons"] });
      setDeleteTarget(null);
    },
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(createPageUrl("AdminDashboard"))} className="p-2 rounded-lg hover:bg-slate-100">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Course Content</h1>
            <p className="text-sm text-slate-500">{course?.title}</p>
          </div>
        </div>
        <Button variant="outline" onClick={() => navigate(createPageUrl(`CourseEditor?id=${courseId}`))}>
          <Pencil className="w-4 h-4 mr-2" /> Edit Details
        </Button>
      </div>

      {/* Modules */}
      {modulesLoading ? (
        <div className="space-y-4">
          {Array(2).fill(0).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
        </div>
      ) : (
        <div className="space-y-4">
          {sortedModules.map((mod, i) => {
            const modLessons = lessonsByModule[mod.id] || [];
            const isExpanded = expandedModules[mod.id] !== undefined ? expandedModules[mod.id] : true;

            return (
              <div key={mod.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                {/* Module Header */}
                <div className="flex items-center gap-3 p-4 border-b border-slate-100">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {i + 1}
                  </div>

                  {editingModule === mod.id ? (
                    <div className="flex-1 flex items-center gap-2">
                      <Input
                        defaultValue={mod.title}
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Enter") updateModuleMutation.mutate({ id: mod.id, title: e.target.value });
                          if (e.key === "Escape") setEditingModule(null);
                        }}
                        className="h-9"
                      />
                      <Button size="sm" variant="ghost" onClick={() => setEditingModule(null)}>
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex-1 flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-slate-900">{mod.title}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">{modLessons.length} lessons</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={() => setEditingModule(mod.id)} className="p-1.5 rounded hover:bg-slate-100">
                          <Pencil className="w-3.5 h-3.5 text-slate-400" />
                        </button>
                        <button onClick={() => setDeleteTarget({ type: "module", id: mod.id })} className="p-1.5 rounded hover:bg-slate-100">
                          <Trash2 className="w-3.5 h-3.5 text-red-400" />
                        </button>
                        <button
                          onClick={() => setExpandedModules(prev => ({ ...prev, [mod.id]: !prev[mod.id] }))}
                          className="p-1.5 rounded hover:bg-slate-100"
                        >
                          {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Lessons */}
                {isExpanded && (
                  <div>
                    {modLessons.map((lesson) => {
                      const Icon = LESSON_ICONS[lesson.type] || FileText;
                      return (
                        <div key={lesson.id} className="flex items-center gap-3 px-6 py-3 border-b border-slate-50 last:border-0 hover:bg-slate-50">
                          <Icon className="w-4 h-4 text-slate-400 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-700 truncate">{lesson.title}</p>
                            <p className="text-xs text-slate-400 capitalize">{lesson.type} {lesson.duration_minutes ? `· ${lesson.duration_minutes} min` : ""}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            <button onClick={() => setEditingLesson(lesson)} className="p-1.5 rounded hover:bg-slate-100">
                              <Pencil className="w-3.5 h-3.5 text-slate-400" />
                            </button>
                            <button onClick={() => setDeleteTarget({ type: "lesson", id: lesson.id })} className="p-1.5 rounded hover:bg-slate-100">
                              <Trash2 className="w-3.5 h-3.5 text-red-400" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    <div className="p-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        onClick={() => setAddLessonToModule(mod.id)}
                      >
                        <Plus className="w-4 h-4 mr-1" /> Add Lesson
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Add Module */}
          {showAddModule ? (
            <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
              <Input
                placeholder="Module title..."
                value={newModuleTitle}
                onChange={(e) => setNewModuleTitle(e.target.value)}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter" && newModuleTitle.trim()) createModuleMutation.mutate(newModuleTitle.trim());
                  if (e.key === "Escape") { setShowAddModule(false); setNewModuleTitle(""); }
                }}
              />
              <Button
                size="sm"
                className="bg-blue-600 hover:bg-blue-700"
                onClick={() => newModuleTitle.trim() && createModuleMutation.mutate(newModuleTitle.trim())}
                disabled={!newModuleTitle.trim() || createModuleMutation.isPending}
              >
                <Save className="w-4 h-4 mr-1" /> Save
              </Button>
              <Button size="sm" variant="ghost" onClick={() => { setShowAddModule(false); setNewModuleTitle(""); }}>
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              variant="outline"
              className="w-full border-dashed"
              onClick={() => setShowAddModule(true)}
            >
              <Plus className="w-4 h-4 mr-2" /> Add Module
            </Button>
          )}
        </div>
      )}

      {/* Lesson Form Dialog */}
      {(editingLesson || addLessonToModule) && (
        <LessonForm
          lesson={editingLesson}
          moduleId={addLessonToModule || editingLesson?.module_id}
          courseId={courseId}
          lessonCount={(lessonsByModule[addLessonToModule || editingLesson?.module_id] || []).length}
          onClose={() => { setEditingLesson(null); setAddLessonToModule(null); }}
          onSaved={() => {
            queryClient.invalidateQueries({ queryKey: ["lessons"] });
            setEditingLesson(null);
            setAddLessonToModule(null);
          }}
        />
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleteTarget?.type}</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. Are you sure?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => {
                if (deleteTarget?.type === "module") deleteModuleMutation.mutate(deleteTarget.id);
                else deleteLessonMutation.mutate(deleteTarget.id);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}