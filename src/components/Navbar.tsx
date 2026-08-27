"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link href="/" className="navbar-brand">
          NexusBlog
        </Link>
        <div className="navbar-links">
          <Link href="/" className="navbar-link">Home</Link>
          {session ? (
            <>
              <Link href="/dashboard" className="navbar-link">Dashboard</Link>
              <button 
                onClick={() => signOut({ callbackUrl: '/' })} 
                className="btn btn-secondary"
                style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="navbar-link">Login</Link>
              <Link href="/register" className="btn btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
