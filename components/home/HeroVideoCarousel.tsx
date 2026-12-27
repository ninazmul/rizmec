import { fetchPlaylistItems } from "@/lib/youtube";
import { HeroVideoCarouselClient } from "./HeroVideoCarouselClient";

export async function HeroVideoCarousel({
  playlistId,
}: {
  playlistId: string;
}) {
  const videos = await fetchPlaylistItems(playlistId);

  return (
    <HeroVideoCarouselClient playlistId={playlistId} videos={videos} />
  );
}
