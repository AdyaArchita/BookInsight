import json
import time
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from webdriver_manager.chrome import ChromeDriverManager
from selenium.webdriver.common.by import By

def scrape(pages=1):
    base_url = "https://books.toscrape.com/catalogue/page-{}.html"
    chrome_options = Options()
    chrome_options.add_argument("--headless")
    
    service = Service(ChromeDriverManager().install())
    driver = webdriver.Chrome(service=service, options=chrome_options)
    
    books = []
    try:
        for page in range(1, pages + 1):
            print(f"Scraping page {page}...")
            driver.get(base_url.format(page))
            book_links = [el.get_attribute("href") for el in driver.find_elements(By.CSS_SELECTOR, "h3 a")]
            
            for link in book_links:
                driver.get(link)
                title = driver.find_element(By.CSS_SELECTOR, "h1").text
                price = driver.find_element(By.CSS_SELECTOR, ".price_color").text
                rating = driver.find_element(By.CSS_SELECTOR, ".star-rating").get_attribute("class").replace("star-rating ", "")
                desc = driver.find_element(By.XPATH, "//div[@id='product_description']/following-sibling::p").text
                img = driver.find_element(By.CSS_SELECTOR, ".item.active img").get_attribute("src")
                
                books.append({
                    "title": title,
                    "price": price,
                    "rating": rating,
                    "description": desc,
                    "url": link,
                    "image": img
                })
                print(f"  - Scraped: {title}")
    finally:
        driver.quit()
        
    with open("books_data.json", "w") as f:
        json.dump(books, f, indent=4)
    print(f"Done! Saved {len(books)} books to books_data.json")

if __name__ == "__main__":
    scrape(pages=1)
