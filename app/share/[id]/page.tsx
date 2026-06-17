import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ShareViewer from "@/components/ShareViewer";

export default async function SharePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const share = await prisma.share.findUnique({
    where: { id },
    include: { placements: { include: { art: true } } },
  });

  if (!share) notFound();

  const data = {
    id: share.id,
    createdAt: share.createdAt.toISOString(),
    placements: share.placements.map((p) => ({
      id: p.id,
      art: { id: p.art.id, url: p.art.url },
      position: [p.posX, p.posY, p.posZ] as [number, number, number],
      normal: [p.normX, p.normY, p.normZ] as [number, number, number],
      rotation: p.rotation,
      width: p.width,
      height: p.height,
    })),
  };

  return <ShareViewer data={data} />;
}
