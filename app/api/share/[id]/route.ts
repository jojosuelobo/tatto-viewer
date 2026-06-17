import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const share = await prisma.share.findUnique({
    where: { id },
    include: { placements: { include: { art: true } } },
  });

  if (!share) {
    return NextResponse.json({ error: "Não encontrado" }, { status: 404 });
  }

  return NextResponse.json({
    id: share.id,
    createdAt: share.createdAt,
    placements: share.placements.map((p) => ({
      id: p.id,
      art: { id: p.art.id, url: p.art.url },
      position: [p.posX, p.posY, p.posZ],
      normal: [p.normX, p.normY, p.normZ],
      rotation: p.rotation,
      width: p.width,
      height: p.height,
    })),
  });
}
