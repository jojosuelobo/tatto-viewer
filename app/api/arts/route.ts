import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { UPLOADS_DIR } from "@/lib/storage";

export async function GET() {
  const arts = await prisma.tattooArt.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(arts);
}

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Arquivo não enviado" }, { status: 400 });
  }

  if (file.type !== "image/png") {
    return NextResponse.json(
      { error: "Apenas arquivos PNG são aceitos" },
      { status: 400 },
    );
  }

  await mkdir(UPLOADS_DIR, { recursive: true });

  const filename = `${randomUUID()}.png`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(UPLOADS_DIR, filename), buffer);

  const art = await prisma.tattooArt.create({
    data: {
      filename,
      url: `/api/uploads/${filename}`,
    },
  });

  return NextResponse.json(art, { status: 201 });
}
