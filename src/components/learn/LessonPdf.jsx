import React from "react";
import { FileDown, ExternalLink, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LessonPdf({ content }) {
  if (!content) {
    return (
      <div className="text-center py-16 text-slate-400">
        <FileText className="w-10 h-10 mx-auto mb-3 opacity-40" />
        <p className="text-sm">No PDF document available.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between bg-slate-800 text-white px-5 py-3 rounded-t-xl">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-slate-300" />
          <span className="text-sm font-medium text-slate-200">PDF Document</span>
        </div>
        <div className="flex gap-2">
          <a href={content} target="_blank" rel="noopener noreferrer">
            <Button size="sm" variant="ghost" className="text-slate-300 hover:text-white hover:bg-slate-700 h-8 text-xs">
              <ExternalLink className="w-3.5 h-3.5 mr-1.5" /> Open
            </Button>
          </a>
          <a href={content} download>
            <Button size="sm" variant="ghost" className="text-slate-300 hover:text-white hover:bg-slate-700 h-8 text-xs">
              <FileDown className="w-3.5 h-3.5 mr-1.5" /> Download
            </Button>
          </a>
        </div>
      </div>
      <div className="border border-slate-200 rounded-b-xl overflow-hidden shadow-sm -mt-1">
        <iframe
          src={content}
          className="w-full h-[680px]"
          title="PDF viewer"
        />
      </div>
    </div>
  );
}