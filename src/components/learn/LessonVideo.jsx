import React from "react";
import { Play, VideoOff } from "lucide-react";

export default function LessonVideo({ content }) {
  if (!content) {
    return (
      <div className="aspect-video bg-slate-900 rounded-2xl flex items-center justify-center">
        <div className="text-center text-slate-400">
          <VideoOff className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">No video URL provided</p>
        </div>
      </div>
    );
  }

  const getEmbedUrl = (url) => {
    const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]+)/);
    if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}?rel=0&modestbranding=1`;
    const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}?title=0&byline=0`;
    return url;
  };

  const embedUrl = getEmbedUrl(content);
  const isEmbed = embedUrl.includes("youtube.com/embed") || embedUrl.includes("player.vimeo.com");

  return (
    <div className="rounded-2xl overflow-hidden shadow-lg bg-black">
      <div className="aspect-video">
        {isEmbed ? (
          <iframe
            src={embedUrl}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            title="Video lesson"
          />
        ) : (
          <video src={content} controls className="w-full h-full" />
        )}
      </div>
    </div>
  );
}