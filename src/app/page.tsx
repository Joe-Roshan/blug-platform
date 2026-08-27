import Link from "next/link";
import { prisma } from "@/lib/prisma";

// Add caching behavior configuration for Next.js App Router
export const revalidate = 0; // Disable static optimization for real-time posts

export default async function Home() {
  const posts = await prisma.post.findMany({
    include: {
      author: { select: { name: true } },
      _count: { select: { comments: true } }
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1 className="page-title">Discover the Future</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>
          Explore the latest thoughts, stories, and ideas.
        </p>
      </div>

      <div style={{ display: 'grid', gap: '2rem', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
        {posts.length === 0 ? (
          <p style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--text-muted)' }}>No posts yet. Be the first to share something!</p>
        ) : (
          posts.map((post) => (
            <Link href={`/posts/${post.id}`} key={post.id} style={{ display: 'block' }}>
              <div className="glass-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: '1.4rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>{post.title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                  By <span style={{ color: 'var(--primary)' }}>{post.author.name}</span>
                </p>
                <p style={{ color: 'var(--text-main)', opacity: 0.8, marginBottom: '1.5rem', flexGrow: 1, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {post.content}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                  <span>{post._count.comments} comments</span>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
