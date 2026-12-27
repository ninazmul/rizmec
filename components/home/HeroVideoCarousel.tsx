import { fetchPlaylistItemsOldestFirst } from "@/lib/youtube";
import { HeroVideoCarouselClient } from "./HeroVideoCarouselClient";

export async function HeroVideoCarousel({
  playlistId,
}: {
  playlistId: string;
}) {
  const videos = await fetchPlaylistItemsOldestFirst(playlistId);

  return (
    <HeroVideoCarouselClient playlistId={playlistId} videos={videos} />
  );
}
