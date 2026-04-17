import time
from django.core.management.base import BaseCommand
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from webdriver_manager.chrome import ChromeDriverManager
from selenium.webdriver.common.by import By
from books.models import Book
from books.services import AIService

class Command(BaseCommand):
    help = 'Scrapes books from books.toscrape.com'

    def add_arguments(self, parser):
        parser.add_argument('--pages', type=int, default=2, help='Number of pages to scrape')

    def handle(self, *args, **options):
        pages = options['pages']
        base_url = "https://books.toscrape.com/catalogue/page-{}.html"
        
        chrome_options = Options()
        chrome_options.add_argument("--headless")
        chrome_options.add_argument("--no-sandbox")
        chrome_options.add_argument("--disable-dev-shm-usage")
        
        service = Service(ChromeDriverManager().install())
        driver = webdriver.Chrome(service=service, options=chrome_options)
        
        ai_service = AIService()
        books_scraped = 0

        try:
            for page in range(1, pages + 1):
                self.stdout.write(f"Scraping page {page}...")
                driver.get(base_url.format(page))
                
                # Get all links to individual book pages
                book_links = [element.get_attribute("href") for element in driver.find_elements(By.CSS_SELECTOR, "h3 a")]
                
                for link in book_links:
                    driver.get(link)
                    
                    title = driver.find_element(By.CSS_SELECTOR, "h1").text
                    price = driver.find_element(By.CSS_SELECTOR, ".price_color").text
                    rating_class = driver.find_element(By.CSS_SELECTOR, ".star-rating").get_attribute("class")
                    rating = rating_class.replace("star-rating ", "")
                    
                    description = ""
                    try:
                        description = driver.find_element(By.XPATH, "//div[@id='product_description']/following-sibling::p").text
                    except:
                        description = "No description available."
                    
                    image_rel_url = driver.find_element(By.CSS_SELECTOR, ".item.active img").get_attribute("src")
                    
                    # Create or update Book
                    book, created = Book.objects.get_or_create(
                        title=title,
                        defaults={
                            'price': price,
                            'rating': rating,
                            'description': description,
                            'book_url': link,
                            'image_url': image_rel_url,
                            'author': 'Unknown' # The site doesn't have author names clearly listed
                        }
                    )
                    
                    if created:
                        self.stdout.write(self.style.SUCCESS(f"Scraped: {title}"))
                        # Generate AI Insights and Index
                        try:
                            ai_service.generate_insights(book)
                            ai_service.index_book(book)
                        except Exception as e:
                            self.stdout.write(self.style.WARNING(f"AI Processing failed for {title}: {e}"))
                        
                        books_scraped += 1
                    
                    if books_scraped >= pages * 20: # Limit safeguard
                        break
                        
        finally:
            driver.quit()
            
        self.stdout.write(self.style.SUCCESS(f"Successfully scraped {books_scraped} books."))
