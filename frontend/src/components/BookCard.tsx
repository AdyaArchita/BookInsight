import Link from 'next/link';
import { Star, ArrowRight } from 'lucide-react';

interface Book {
  id: number;
  title: string;
  author: string;
  price: string;
  rating: string;
  image_url: string;
}

export default function BookCard({ book }: { book: Book }) {
  return (
    <div className="glass group rounded-2xl overflow-hidden transition-all hover:-translate-y-2 hover:shadow-2xl hover:shadow-indigo-500/20">
      <div className="relative h-64 overflow-hidden">
        <img 
          src={book.image_url} 
          alt={book.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/60 px-2 py-1 rounded-md">
          <Star size={14} className="text-yellow-400 fill-yellow-400" />
          <span className="text-sm font-bold">{book.rating}</span>
        </div>
      </div>
      
      <div className="p-5">
        <h3 className="font-bold text-lg mb-1 truncate">{book.title}</h3>
        <p className="text-gray-400 text-sm mb-4">{book.author}</p>
        
        <div className="flex items-center justify-between mt-auto">
          <span className="text-xl font-bold text-indigo-400">{book.price}</span>
          <Link 
            href={`/books/${book.id}`}
            className="flex items-center gap-1 text-sm font-semibold hover:text-indigo-300 transition-colors"
          >
            Details <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
