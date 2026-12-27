"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, ExternalLink, Play } from "lucide-react";

interface VideoItem {
  videoId: string;
  title: string;
  thumbnailUrl: string;
}

interface HeroVideoCarouselClientProps {
  playlistId: string;
  videos: VideoItem[];
}

export function HeroVideoCarouselClient({
  playlistId,
  videos,
}: HeroVideoCarouselClientProps) {
  const availableVideos = videos.filter((video) => video.videoId);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeVideo = availableVideos[activeIndex];

  const move = (direction: -1 | 1) => {
    setActiveIndex(
      (index) =>
        (index + direction + availableVideos.length) % availableVideos.length,
    );
  };

  return (
    <div className="lg:col-span-5 relative w-full min-w-0">
      <div className="absolute -inset-2 rounded-3xl bg-gradient-to-r from-cyan-500/15 via-emerald-500/10 to-indigo-500/15 blur-2xl opacity-60 pointer-events-none" />

      <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-neutral-950/80 p-4 sm:p-5 shadow-2xl backdrop-blur-2xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/20 bg-cyan-400/10">
              <Play className="h-3.5 w-3.5 fill-cyan-300 text-cyan-300" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-neutral-500">
                RIZMEC / Video Library
              </p>
              <p className="truncate text-sm font-semibold text-white">
                {activeVideo?.title ?? "Featured videos"}
              </p>
            </div>
          </div>

          {availableVideos.length > 0 && (
            <div className="flex shrink-0 items-center gap-2">
              <span className="font-mono text-[10px] text-neutral-500">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(availableVideos.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={() => move(-1)}
                aria-label="Show previous video"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-neutral-300 transition hover:border-cyan-300/40 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => move(1)}
                aria-label="Show next video"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-neutral-300 transition hover:border-cyan-300/40 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-black">
          <iframe
            key={activeVideo?.videoId ?? playlistId}
            src={
              activeVideo
                ? `https://www.youtube.com/embed/${activeVideo.videoId}`
                : `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(playlistId)}`
            }
            title={activeVideo?.title ?? "RIZMEC video playlist"}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        </div>

        {availableVideos.length > 0 ? (
          <div
            className="no-scrollbar mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1"
            role="group"
            aria-label="Videos in the playlist"
          >
            {availableVideos.map((video, index) => (
              <button
                type="button"
                key={video.videoId}
                onClick={() => setActiveIndex(index)}
                aria-label={`Play ${video.title}`}
                aria-pressed={index === activeIndex}
                className={`group w-[42%] shrink-0 snap-start overflow-hidden rounded-xl border text-left transition sm:w-[34%] ${
                  index === activeIndex
                    ? "border-cyan-300/60 bg-cyan-300/[0.08]"
                    : "border-white/10 bg-white/[0.03] hover:border-white/25"
                }`}
              >
                <img
                  src={
                    video.thumbnailUrl ||
                    `https://i.ytimg.com/vi/${video.videoId}/mqdefault.jpg`
                  }
                  alt=""
                  loading="lazy"
                  className="aspect-video w-full object-cover"
                />
                <span className="block truncate px-2.5 py-2 text-[10px] font-medium text-neutral-300">
                  {video.title}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-3 flex items-center justify-between gap-3 text-[10px] font-mono text-neutral-500">
            <span>PLAYLIST • 16:9 VIDEO</span>
            <a
              href={`https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-neutral-300 transition hover:text-cyan-300"
            >
              Open playlist
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
