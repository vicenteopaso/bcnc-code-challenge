import { notFound } from "next/navigation";
import { loadPodcastDetail } from "@/app/server-data";
import { podcastIdSchema } from "@/lib/podcasts/schemas";
import { EpisodeView } from "./EpisodeView";

export default async function EpisodePage({
  params,
}: {
  params: Promise<{ podcastId: string; episodeId: string }>;
}) {
  const { podcastId, episodeId } = await params;
  if (!podcastIdSchema.safeParse(podcastId).success) notFound();
  if (!podcastIdSchema.safeParse(episodeId).success) notFound();

  const initialDetail = await loadPodcastDetail(podcastId);
  return <EpisodeView podcastId={podcastId} episodeId={episodeId} initialDetail={initialDetail} />;
}
