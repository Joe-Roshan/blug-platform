"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

type Post = {
  id: string;
  title: string;
  createdAt: string;
  _count: { comments: number };
};

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated") {
      fetchPosts();
    }
  }, [status, router]);

  const fetchPosts = async () => {
    try {
      const res = await fetch("/api/posts");
      const data = await res.json();
      // Filter posts by logged in user (since API returns all, we could make a specific API for user posts, but filtering here for simplicity or we can update the API to /api/posts/me)
      // Actually, since we want to be secure, let's filter on the client based on session.user.id for this simple project, although a specific endpoint is better.
      const userPosts = data.filter((p: any) => p.author.id === (session?.user as any)?.id);
      setPosts(userPosts);
    } catch (error) {
      console.error("Failed to fetch posts", error);
    } finally {
      setLoading(false);
    }
  };

  const deletePost = async (id: string) => {
    if (!confirm("Are you sure you want to delete this post?")) return;
    try {
      const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
      if (res.ok) {
        setPosts(posts.filter(p => p.id !== id));
      }
    } catch (error) {
      console.error("Failed to delete post", error);
    }
  };

  if (status === "loading" || loading) {
    return <div style={{ textAlign: 'center', marginTop: '4rem' }}>Loading...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className="page-title" style={{ marginBottom: 0 }}>Your Dashboard</h1>
        <Link href="/posts/new" className="btn btn-primary">
          Write a Post
        </Link>
      </div>

      <div className="glass-panel">
        <h2 style={{ marginBottom: '1.5rem' }}>My Posts</h2>
        {posts.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>You haven't written any posts yet.</p>
        ) : (
          <ul style={{ listStyle: 'none' }}>
            {posts.map(post => (
              <li key={post.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 0', borderBottom: '1px solid var(--surface-border)' }}>
                <div>
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>
                    <Link href={`/posts/${post.id}`} style={{ color: 'var(--text-main)' }}>{post.title}</Link>
                  </h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {new Date(post.createdAt).toLocaleDateString()} • {post._count?.comments || 0} Comments
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <Link href={`/posts/${post.id}/edit`} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>Edit</Link>
                  <button onClick={() => deletePost(post.id)} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem', color: 'var(--accent)' }}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
