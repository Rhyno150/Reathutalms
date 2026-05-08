import React, { useState } from "react";

import { useMutation } from "@tanstack/react-query";
import { X, Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";

export default function LessonForm({ lesson, moduleId, courseId, lessonCount, onClose, onSaved }) {
  const isEdit = !!lesson;
  const [form, setForm] = useState({
    title: lesson?.title || "",
    type: lesson?.type || "video",
    content: lesson?.content || "",
    duration_minutes: lesson?.duration_minutes || "",
    quiz_questions: lesson?.quiz_questions || [],
  });
  const [uploading, setUploading] = useState(false);