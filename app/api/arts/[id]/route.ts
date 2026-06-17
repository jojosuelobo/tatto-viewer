import { NextResponse } from "next/server";
import { unlink } from "node:fs/promises";
import { prisma } from "@/lib/prisma";
import { uploadPathFor } from "@/lib/storage";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const art = await prisma.tattooArt.findUnique({ where: { id } });
  if (!art) {
    return NextResponse.json({ error: "Arte não encontrada" }, { status: 404 });
  }

  await prisma.tattooArt.delete({ where: { id } });
  await unlink(uploadPathFor(art.filename)).catch(() => {});

  return NextResponse.json({ ok: true });
}
