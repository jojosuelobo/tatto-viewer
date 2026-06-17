import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface PlacementInput {
  artId: string;
  position: [number, number, number];
  normal: [number, number, number];
  rotation: number;
  width: number;
  height: number;
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { placements?: PlacementInput[] };
  const placements = body.placements ?? [];

  if (placements.length === 0) {
    return NextResponse.json(
      { error: "Nenhum posicionamento para compartilhar" },
      { status: 400 },
    );
  }

  const share = await prisma.share.create({
    data: {
      placements: {
        create: placements.map((p) => ({
          artId: p.artId,
          posX: p.position[0],
          posY: p.position[1],
          posZ: p.position[2],
          normX: p.normal[0],
          normY: p.normal[1],
          normZ: p.normal[2],
          rotation: p.rotation,
          width: p.width,
          height: p.height,
        })),
      },
    },
  });

  return NextResponse.json({ id: share.id }, { status: 201 });
}
