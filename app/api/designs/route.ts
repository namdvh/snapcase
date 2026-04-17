import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const designs = await prisma.design.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      thumbnailUrl: true,
      phoneModel: true,
      published: true,
      updatedAt: true,
    },
  });

  return NextResponse.json(designs);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { title, canvasData, thumbnailUrl, phoneModel } = await req.json();

  const design = await prisma.design.create({
    data: {
      title: title ?? "Untitled Design",
      canvasData,
      thumbnailUrl,
      phoneModel: phoneModel ?? "iphone-15",
      userId: session.user.id,
    },
  });

  return NextResponse.json(design, { status: 201 });
}
