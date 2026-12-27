

interface VideoItem {
  videoId: string;
  title: string;
  thumbnailUrl: string;
}

interface PlaylistItemsResponse {
  items?: Array<{
    snippet?: {
      resourceId?: { videoId?: string };
      title?: string;
      thumbnails?: { medium?: { url?: string } };
    };
  }>;
}

interface VideoDetailsResponse {
  items?: Array<{
    id?: string;
    snippet?: { publishedAt?: string };
  }>;
}

export async function fetchPlaylistItems(playlistId: string, maxResults = 50): Promise<VideoItem[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    console.warn('YOUTUBE_API_KEY is not set. Returning empty list.');
    return [];
  }
  const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${encodeURIComponent(
    playlistId
  )}&maxResults=${maxResults}&key=${apiKey}`;
  const res = await fetch(url);
  if (!res.ok) {
    console.error('Failed to fetch playlist items', res.status, await res.text());
    return [];
  }
  const data = (await res.json()) as PlaylistItemsResponse;
  return (data.items ?? [])
    .map(({ snippet }) => ({
      videoId: snippet?.resourceId?.videoId ?? "",
      title: snippet?.title ?? "",
      thumbnailUrl: snippet?.thumbnails?.medium?.url ?? "",
    }))
    .filter((video) => video.videoId);
}

export async function fetchPlaylistItemsOldestFirst(
  playlistId: string,
  maxResults = 50,
): Promise<VideoItem[]> {
  const videos = await fetchPlaylistItems(playlistId, maxResults);
  if (videos.length === 0) return videos;

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) return videos;

  const videoIds = videos.map((video) => video.videoId).join(",");
  const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${encodeURIComponent(
    videoIds,
  )}&key=${apiKey}`;
  const res = await fetch(url);
  if (!res.ok) {
    console.error("Failed to fetch video upload dates", res.status, await res.text());
    return [];
  }

  const data = (await res.json()) as VideoDetailsResponse;
  const publishedAtById = new Map(
    (data.items ?? []).map((video) => [video.id, video.snippet?.publishedAt]),
  );

  return videos
    .map((video, index) => ({
      video,
      index,
      publishedAt: publishedAtById.get(video.videoId),
    }))
    .sort((left, right) => {
      const leftTime = left.publishedAt ? Date.parse(left.publishedAt) : NaN;
      const rightTime = right.publishedAt ? Date.parse(right.publishedAt) : NaN;
      const leftHasDate = Number.isFinite(leftTime);
      const rightHasDate = Number.isFinite(rightTime);

      if (leftHasDate && rightHasDate) {
        return leftTime - rightTime || left.index - right.index;
      }
      if (leftHasDate) return -1;
      if (rightHasDate) return 1;
      return left.index - right.index;
    })
    .map(({ video }) => video);
}
