from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import BookViewSet, RAGQueryView, BookUploadView, ProcessBooksView

router = DefaultRouter()
router.register(r'books', BookViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('rag/query/', RAGQueryView.as_view(), name='rag-query'),
    path('books/upload/', BookUploadView.as_view(), name='book-upload'),
    path('books/process/', ProcessBooksView.as_view(), name='process-books'),
]
