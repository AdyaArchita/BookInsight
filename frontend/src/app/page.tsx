'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import BookCard from '@/components/BookCard';
import { Search, Loader2 } from 'lucide-react';

interface Book {
  id: number;
  title: string;
  author: string;
  price: string;
  rating: string;
  image_url: string;
}

export default function Dashboard() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    api.get('/books/')
      .then(res => {
        setBooks(res.data.results);
        setLoading(false);
      })
      .catch((err: Error) => console.error(err));
  }, []);

  const filteredBooks = books.filter((book: Book) => 
    book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    book.author.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-12">
      <header className="text-center space-y-4 py-12">
        <h1 className="text-5xl font-extrabold tracking-tight">
          Intelligent <span className="gradient-text">Book Exploration</span>
        </h1>
        <p className="text-gray-400 text-xl max-w-2xl mx-auto">
          Discover insights, summaries, and ask questions about your favorite books powered by advanced RAG technology.
        </p>
        
        <div className="max-w-xl mx-auto relative mt-8">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search books by title or author..."
            className="w-full pl-12 pr-4 py-4 rounded-full text-lg"
            value={searchTerm}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-indigo-500" size={48} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredBooks.length > 0 ? (
            filteredBooks.map((book: Book) => (
              <BookCard key={book.id} book={book} />
            ))
          ) : (
            <div className="col-span-full text-center py-20 text-gray-500 text-xl">
              No books found matching your search.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
