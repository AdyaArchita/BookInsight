from django.db import models

class Book(models.Model):
    title = models.CharField(max_length=500)
    author = models.CharField(max_length=255, default="Unknown")
    rating = models.CharField(max_length=50)
    price = models.CharField(max_length=50)
    description = models.TextField()
    book_url = models.URLField(max_length=1000)
    image_url = models.URLField(max_length=1000)
    created_at = models.DateTimeField(auto_now_add=True)

    # AI Insights
    summary = models.TextField(null=True, blank=True)
    genre = models.CharField(max_length=100, null=True, blank=True)
    sentiment = models.CharField(max_length=50, null=True, blank=True)
    ai_metadata = models.JSONField(null=True, blank=True) # For recommendations or other data

    def __str__(self):
        return self.title

class BookChunk(models.Model):
    book = models.ForeignKey(Book, related_name='chunks', on_delete=models.CASCADE)
    chunk_text = models.TextField()
    chunk_index = models.IntegerField()
    # We'll store external vector DB ID if needed, 
    # but ChromaDB will handle the embeddings association.
    vector_id = models.CharField(max_length=255, null=True, blank=True)

    def __str__(self):
        return f"Chunk {self.chunk_index} of {self.book.title}"
