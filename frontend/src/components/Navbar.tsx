import Link from 'next/link';
import { BookOpen, Search, MessageSquarePlus } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="glass sticky top-0 z-50 px-6 py-4 flex items-center justify-between mx-4 my-4 rounded-2xl">
      <Link href="/" className="flex items-center gap-2 text-2xl font-bold">
        <BookOpen className="text-indigo-500" />
        <span className="gradient-text">BookInsight</span>
      </Link>
      
      <div className="flex items-center gap-8">
        <Link href="/" className="hover:text-indigo-400 font-medium transition-colors">Dashboard</Link>
        <Link href="/ask" className="hover:text-indigo-400 font-medium transition-colors">Ask AI</Link>
        <Link href="/upload" className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg transition-all">
          <MessageSquarePlus size={18} />
          <span>Upload</span>
        </Link>
      </div>
    </nav>
  );
}
