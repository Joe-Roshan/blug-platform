import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { content } = await req.json();
    if (!content) {
      return NextResponse.json({ message: "Missing fields" }, { status: 400 });
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        postId: id,
        authorId: (session.user as any).id,
      },
      include: {
        author: { select: { name: true, id: true } }
      }
    });

    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: "Error creating comment" }, { status: 500 });
  }
}
