const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus, BookOpen, Users, BarChart3, Eye, EyeOff,
  Pencil, Trash2, MoreVertical, GraduationCap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import EmptyState from "@/components/shared/EmptyState";

const STATUS_BADGE = {
  draft: "bg-yellow-100 text-yellow-700",
  published: "bg-green-100 text-green-700",
  archived: "bg-slate-100 text-slate-600",
};

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    db.auth.me().then((u) => {
      if (u.role !== "admin") navigate(createPageUrl("Home"));
      else setUser(u);
    }).catch(() => db.auth.redirectToLogin());
  }, []);

  const { data: courses = [], isLoading } = useQuery({
    queryKey: ["admin-courses"],
    queryFn: () => db.entities.Course.list("-created_date"),
    enabled: !!user,
  });

  const { data: enrollments = [] } = useQuery({
    queryKey: ["all-enrollments"],
    queryFn: () => db.entities.Enrollment.list(),
    enabled: !!user,
  });

  const { data: modules = [] } = useQuery({
    queryKey: ["all-modules-admin"],
    queryFn: () => db.entities.Module.list(),
    enabled: !!user,
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, status }) => db.entities.Course.update(id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-courses"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => db.entities.Course.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-courses"] });
      setDeleteId(null);
    },
  });

  const enrollCountMap = enrollments.reduce((acc, e) => {
    acc[e.course_id] = (acc[e.course_id] || 0) + 1;
    return acc;
  }, {});

  const moduleCountMap = modules.reduce((acc, m) => {
    acc[m.course_id] = (acc[m.course_id] || 0) + 1;
    return acc;
  }, {});

  const stats = [
    { icon: BookOpen, label: "Total Courses", value: courses.length, color: "text-blue-600 bg-blue-50" },
    { icon: Users, label: "Enrollments", value: enrollments.length, color: "text-purple-600 bg-purple-50" },
    { icon: Eye, label: "Published", value: courses.filter(c => c.status === "published").length, color: "text-green-600 bg-green-50" },
  ];

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Admin Panel</h1>
          <p className="text-slate-500 mt-1">Manage your courses and content</p>
        </div>
        <Link to={createPageUrl("CourseEditor")}>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" /> New Course
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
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

      {/* Courses List */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-900">All Courses</h2>
        </div>

        {isLoading ? (
          <div className="p-6 space-y-4">
            {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-lg" />)}
          </div>
        ) : courses.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No courses yet"
            description="Create your first course to get started"
            actionLabel="Create Course"
            onAction={() => navigate(createPageUrl("CourseEditor"))}
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {courses.map((course) => (
              <div key={course.id} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 transition-colors">
                {/* Thumbnail */}
                <div className="w-16 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-slate-100">
                  {course.thumbnail_url ? (
                    <img src={course.thumbnail_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-white/80" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-slate-900 truncate">{course.title}</h3>
                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                    <span>{moduleCountMap[course.id] || 0} modules</span>
                    <span>{enrollCountMap[course.id] || 0} students</span>
                  </div>
                </div>

                {/* Status */}
                <Badge className={`${STATUS_BADGE[course.status || "draft"]} capitalize text-xs`}>
                  {course.status || "draft"}
                </Badge>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate(createPageUrl(`ModuleEditor?courseId=${course.id}`))}
                    className="hidden sm:flex"
                  >
                    <BarChart3 className="w-3.5 h-3.5 mr-1.5" /> Manage Content
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="p-2 rounded-lg hover:bg-slate-100">
                        <MoreVertical className="w-4 h-4 text-slate-400" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => navigate(createPageUrl(`CourseEditor?id=${course.id}`))}>
                        <Pencil className="w-4 h-4 mr-2" /> Edit Course
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate(createPageUrl(`ModuleEditor?courseId=${course.id}`))}>
                        <BarChart3 className="w-4 h-4 mr-2" /> Manage Content
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => toggleMutation.mutate({
                          id: course.id,
                          status: course.status === "published" ? "draft" : "published"
                        })}
                      >
                        {course.status === "published" ? (
                          <><EyeOff className="w-4 h-4 mr-2" /> Unpublish</>
                        ) : (
                          <><Eye className="w-4 h-4 mr-2" /> Publish</>
                        )}
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-red-600" onClick={() => setDeleteId(course.id)}>
                        <Trash2 className="w-4 h-4 mr-2" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Course</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the course and all its content. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => deleteMutation.mutate(deleteId)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}