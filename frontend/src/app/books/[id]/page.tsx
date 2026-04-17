'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import api from '@/lib/api';
import { Loader2, Star, Sparkles, BookOpen, ThumbsUp, MessageCircle } from 'lucide-react';
import BookCard from '@/components/BookCard';

interface BookDetails {
  id: number;
  title: string;
  author: string;
  price: string;
  rating: string;
  image_url: string;
  description: string;
  summary?: string;
  genre?: string;
  sentiment?: string;
}

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState<BookDetails | null>(null);
  const [recommendations, setRecommendations] = useState<BookDetails[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const bookRes = await api.get(`/books/${id}/`);
        setBook(bookRes.data);
        
        const recRes = await api.get(`/books/${id}/recommend/`);
        setRecommendations(recRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return (
    <div className="flex justify-center items-center min-h-[60vh]">
      <Loader2 className="animate-spin text-indigo-500" size={64} />
    </div>
  );

  if (!book) return <div>Book not found</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-20">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pt-8">
        <div className="md:col-span-1">
          <div className="glass p-4 rounded-3xl sticky top-32">
            <img 
              src={book.image_url} 
              alt={book.title} 
              className="w-full h-auto rounded-2xl shadow-2xl"
            />
            <div className="mt-6 space-y-4">
              <div className="flex justify-between items-center text-2xl font-bold">
                <span className="text-indigo-400">{book.price}</span>
                <div className="flex items-center gap-1">
                  <Star className="text-yellow-400 fill-yellow-400" size={20} />
                  <span>{book.rating}</span>
                </div>
              </div>
              <button className="btn-primary w-full flex items-center justify-center gap-2">
                <BookOpen size={20} /> Preview Book
              </button>
            </div>
          </div>
        </div>

        <div className="md:col-span-2 space-y-8">
          <div>
            <h1 className="text-4xl md:text-5xl font-black mb-2">{book.title}</h1>
            <p className="text-xl text-gray-400">by <span className="text-indigo-300">{book.author}</span></p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="glass p-4 rounded-2xl">
              <p className="text-gray-400 text-sm mb-1 uppercase tracking-wider font-bold">Genre</p>
              <p className="text-xl font-bold text-indigo-300">{book.genre || 'Calculating...'}</p>
            </div>
            <div className="glass p-4 rounded-2xl">
              <p className="text-gray-400 text-sm mb-1 uppercase tracking-wider font-bold">Sentiment</p>
              <p className="text-xl font-bold text-pink-400">{book.sentiment || 'Analyzing...'}</p>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-2xl font-bold flex items-center gap-2">
              <Sparkles className="text-indigo-400" /> AI Summary
            </h3>
            <div className="glass p-6 rounded-2xl leading-relaxed text-gray-300">
              {book.summary || book.description}
            </div>
          </div>

          <div className="space-y-4 pt-8">
            <h3 className="text-2xl font-bold flex items-center gap-2">
              <ThumbsUp className="text-indigo-400" /> Recommended For You
            </h3>
            <div className="grid grid-cols-2 gap-6">
              {recommendations.slice(0, 2).map((rec: BookDetails) => (
                <BookCard key={rec.id} book={rec} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
