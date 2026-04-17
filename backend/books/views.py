from django.core.management import call_command
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Book
from .serializers import BookSerializer, RecommendationSerializer
from .services import AIService
import threading

class BookViewSet(viewsets.ModelViewSet):
    queryset = Book.objects.all().order_by('-created_at')
    serializer_class = BookSerializer

    @action(detail=True, methods=['get'])
    def recommend(self, request, pk=None):
        ai_service = AIService()
        recommendations = ai_service.get_recommendations(pk)
        serializer = RecommendationSerializer(recommendations, many=True)
        return Response(serializer.data)

class RAGQueryView(APIView):
    def post(self, request):
        query = request.data.get('query')
        if not query:
            return Response({"error": "Query is required"}, status=status.HTTP_400_BAD_REQUEST)
        
        ai_service = AIService()
        result = ai_service.query_rag(query)
        return Response(result)

class BookUploadView(APIView):
    def post(self, request):
        serializer = BookSerializer(data=request.data)
        if serializer.is_valid():
            book = serializer.save()
            ai_service = AIService()
            ai_service.generate_insights(book)
            ai_service.index_book(book)
            return Response(BookSerializer(book).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class ProcessBooksView(APIView):
    """Triggers the Selenium scraper to collect and process books (Bonus Requirement)."""
    def post(self, request):
        pages = request.data.get('pages', 1)
        
        def run_scraper():
            call_command('scrape_books', pages=pages)
            
        # Run in background to avoid timeout
        thread = threading.Thread(target=run_scraper)
        thread.start()
        
        return Response({"status": "Scraping started in background... check dashboard in 1-2 minutes."}, status=status.HTTP_202_ACCEPTED)
