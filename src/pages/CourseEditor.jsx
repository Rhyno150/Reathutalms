const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

import { useQuery, useMutation } from "@tanstack/react-query";
import { ArrowLeft, Save, Upload, Image } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DollarSign } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const CATEGORIES = [
  { value: "web_development", label: "Web Development" },
  { value: "mobile_development", label: "Mobile Development" },
  { value: "data_science", label: "Data Science" },
  { value: "machine_learning", label: "Machine Learning" },
  { value: "design", label: "Design" },
  { value: "business", label: "Business" },
  { value: "marketing", label: "Marketing" },
  { value: "photography", label: "Photography" },
  { value: "music", label: "Music" },
  { value: "other", label: "Other" },
];

export default function CourseEditor() {
  const params = new URLSearchParams(window.location.search);
  const courseId = params.get("id");
  const isEdit = !!courseId;
  const navigate = useNavigate();
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    short_description: "",
    category: "web_development",
    difficulty: "beginner",
    instructor_name: "",
    instructor_bio: "",
    estimated_hours: "",
    thumbnail_url: "",
    status: "draft",
    price: 0,
    currency: "GHS",
  });

  useEffect(() => {
    db.auth.me().then((u) => {
      if (u.role !== "admin") navigate(createPageUrl("Home"));
    }).catch(() => db.auth.redirectToLogin());
  }, []);

  const { data: existingCourse, isLoading } = useQuery({
    queryKey: ["edit-course", courseId],
    queryFn: () => db.entities.Course.filter({ id: courseId }),
    select: (data) => data[0],
    enabled: isEdit,
  });

  useEffect(() => {
    if (existingCourse) {
      setForm({
        title: existingCourse.title || "",
        description: existingCourse.description || "",
        short_description: existingCourse.short_description || "",
        category: existingCourse.category || "web_development",
        difficulty: existingCourse.difficulty || "beginner",
        instructor_name: existingCourse.instructor_name || "",
        instructor_bio: existingCourse.instructor_bio || "",
        estimated_hours: existingCourse.estimated_hours || "",
        thumbnail_url: existingCourse.thumbnail_url || "",
        status: existingCourse.status || "draft",
        price: existingCourse.price || 0,
        currency: existingCourse.currency || "GHS",
      });
    }
  }, [existingCourse]);

  const saveMutation = useMutation({
    mutationFn: (data) => {
      const payload = {
        ...data,
        estimated_hours: data.estimated_hours ? Number(data.estimated_hours) : undefined,
        price: data.price ? Number(data.price) : 0,
      };
      if (isEdit) return db.entities.Course.update(courseId, payload);
      return db.entities.Course.create(payload);
    },
    onSuccess: (result) => {
      const id = isEdit ? courseId : result.id;
      navigate(createPageUrl(`ModuleEditor?courseId=${id}`));
    },
  });

  const handleThumbnail = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await db.integrations.Core.UploadFile({ file });
    setForm(prev => ({ ...prev, thumbnail_url: file_url }));
    setUploading(false);
  };

  const updateField = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  if (isEdit && isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <button onClick={() => navigate(createPageUrl("AdminDashboard"))} className="p-2 rounded-lg hover:bg-slate-100">
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <h1 className="text-2xl font-bold text-slate-900">
          {isEdit ? "Edit Course" : "New Course"}
        </h1>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
        {/* Thumbnail */}
        <div>
          <Label className="text-sm font-medium text-slate-700 mb-2 block">Thumbnail</Label>
          <div className="flex items-start gap-4">
            <div className="w-40 h-24 rounded-xl bg-slate-100 overflow-hidden flex-shrink-0 border border-slate-200">
              {form.thumbnail_url ? (
                <img src={form.thumbnail_url} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  <Image className="w-8 h-8" />
                </div>
              )}
            </div>
            <div>
              <label className="cursor-pointer">
                <input type="file" accept="image/*" className="hidden" onChange={handleThumbnail} />
                <Button type="button" variant="outline" disabled={uploading} asChild>
                  <span>
                    <Upload className="w-4 h-4 mr-2" />
                    {uploading ? "Uploading..." : "Upload Image"}
                  </span>
                </Button>
              </label>
              <p className="text-xs text-slate-500 mt-2">Recommended: 1280×720px</p>
            </div>
          </div>
        </div>

        {/* Title */}
        <div>
          <Label htmlFor="title">Course Title *</Label>
          <Input
            id="title"
            value={form.title}
            onChange={(e) => updateField("title", e.target.value)}
            placeholder="e.g., Complete Web Development Bootcamp"
            className="mt-1.5"
          />
        </div>

        {/* Short description */}
        <div>
          <Label htmlFor="short_desc">Short Description</Label>
          <Input
            id="short_desc"
            value={form.short_description}
            onChange={(e) => updateField("short_description", e.target.value)}
            placeholder="Brief one-liner for course cards"
            className="mt-1.5"
          />
        </div>

        {/* Description */}
        <div>
          <Label htmlFor="desc">Full Description *</Label>
          <Textarea
            id="desc"
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            placeholder="Detailed course description..."
            rows={5}
            className="mt-1.5"
          />
        </div>

        {/* Category & Difficulty */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label>Category *</Label>
            <Select value={form.category} onValueChange={(v) => updateField("category", v)}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                {CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Difficulty</Label>
            <Select value={form.difficulty} onValueChange={(v) => updateField("difficulty", v)}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="beginner">Beginner</SelectItem>
                <SelectItem value="intermediate">Intermediate</SelectItem>
                <SelectItem value="advanced">Advanced</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Instructor */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label>Instructor Name</Label>
            <Input
              value={form.instructor_name}
              onChange={(e) => updateField("instructor_name", e.target.value)}
              placeholder="John Doe"
              className="mt-1.5"
            />
          </div>
          <div>
            <Label>Estimated Hours</Label>
            <Input
              type="number"
              value={form.estimated_hours}
              onChange={(e) => updateField("estimated_hours", e.target.value)}
              placeholder="10"
              className="mt-1.5"
            />
          </div>
        </div>

        <div>
          <Label>Instructor Bio</Label>
          <Textarea
            value={form.instructor_bio}
            onChange={(e) => updateField("instructor_bio", e.target.value)}
            placeholder="Brief instructor biography..."
            rows={3}
            className="mt-1.5"
          />
        </div>

        {/* Pricing */}
        <div className="border-t border-slate-100 pt-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-blue-600" /> Pricing
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Price (0 = Free)</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => updateField("price", e.target.value)}
                placeholder="0.00"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label>Currency</Label>
              <Select value={form.currency} onValueChange={(v) => updateField("currency", v)}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="GHS">GHS — Ghanaian Cedi</SelectItem>
                  <SelectItem value="NGN">NGN — Nigerian Naira</SelectItem>
                  <SelectItem value="USD">USD — US Dollar</SelectItem>
                  <SelectItem value="ZAR">ZAR — South African Rand</SelectItem>
                  <SelectItem value="KES">KES — Kenyan Shilling</SelectItem>
                  <SelectItem value="GBP">GBP — British Pound</SelectItem>
                  <SelectItem value="EUR">EUR — Euro</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <p className="text-xs text-slate-400 mt-2">Students will pay via Paystack. Set to 0 for a free course.</p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <Button variant="outline" onClick={() => navigate(createPageUrl("AdminDashboard"))}>
            Cancel
          </Button>
          <Button
            className="bg-blue-600 hover:bg-blue-700"
            onClick={() => saveMutation.mutate(form)}
            disabled={!form.title || !form.description || saveMutation.isPending}
          >
            <Save className="w-4 h-4 mr-2" />
            {saveMutation.isPending ? "Saving..." : isEdit ? "Save & Continue" : "Create & Add Content"}
          </Button>
        </div>
      </div>
    </div>
  );
}