import { notFound } from "next/navigation";
import { loadPodcastDetail } from "@/app/server-data";
import { podcastIdSchema } from "@/lib/podcasts/schemas";
import { PodcastView } from "./PodcastView";

export default async function PodcastPage({ params }: { params: Promise<{ podcastId: string }> }) {
  const { podcastId } = await params;
  if (!podcastIdSchema.safeParse(podcastId).success) notFound();

  const initialDetail = await loadPodcastDetail(podcastId);
  return <PodcastView podcastId={podcastId} initialDetail={initialDetail} />;
}
