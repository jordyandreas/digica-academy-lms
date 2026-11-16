"use client";

import {
  buildYouTubeEmbedUrl,
  extractYouTubeVideoId,
} from "@/utils/youtube";

interface LessonVideoProps {
  videoUrl: string;
  title: string;
}

export function LessonVideo({ videoUrl, title }: LessonVideoProps) {
  const youtubeId = extractYouTubeVideoId(videoUrl);

  return (
    <div className="aspect-video w-full overflow-hidden rounded-lg border border-zinc-200 bg-zinc-900">
      {youtubeId ? (
        <iframe
          className="h-full w-full"
          src={buildYouTubeEmbedUrl(youtubeId)}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <video
          className="h-full w-full object-contain"
          src={videoUrl}
          title={title}
          controls
          playsInline
          preload="metadata"
        >
          Your browser does not support the video tag.
        </video>
      )}
    </div>
  );
}
