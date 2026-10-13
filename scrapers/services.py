import cloudscraper
from bs4 import BeautifulSoup

class HardwareStoreScraper:
    @staticmethod
    def scrape_domino(query):
        """
        Scrapes product search results from Domino Georgia bypassing Cloudflare.
        """
        url = f"https://domino.com.ge/ge/search/?q={query}"
        
        scraper = cloudscraper.create_scraper(
            browser={
                'browser': 'chrome',
                'platform': 'windows',
                'desktop': True
            }
        )
        
        products = []
        try:
            response = scraper.get(url, timeout=15)
            if response.status_code == 200:
                soup = BeautifulSoup(response.content, 'html.parser')
                
                items = soup.select('.product-thumb, .product-layout, div[class*="product"]')
                
                for item in items:
                    title_elem = item.select_one('.caption a, .product-title, h4, a[class*="title"]')
                    price_elem = item.select_one('.price-new, .price, span[class*="price"]')
                    img_elem = item.select_one('img')

                    if title_elem:
                        title = title_elem.get_text(strip=True)
                        price = price_elem.get_text(strip=True) if price_elem else "N/A"
                        img_url = img_elem.get('src') or img_elem.get('data-src') if img_elem else ""

                        if title and not any(p['title'] == title for p in products):
                            products.append({
                                "store": "Domino",
                                "title": title,
                                "price": price,
                                "image_url": img_url
                            })
                            
                    if len(products) >= 10:
                        break
        except Exception as e:
            print(f"Error scraping Domino: {e}")
        
        return products

    @staticmethod
    def scrape_modus(query):
        """
        Scrapes product search results from Modus Georgia.
        """
        url = f"https://modus.ge/ge/search?q={query}"
        scraper = cloudscraper.create_scraper()
        products = []
        try:
            response = scraper.get(url, timeout=15)
            if response.status_code == 200:
                soup = BeautifulSoup(response.content, 'html.parser')
                items = soup.select('.product-item, .item, div[class*="product"]')
                for item in items:
                    title_elem = item.select_one('.product-title, h3, a[class*="title"]')
                    price_elem = item.select_one('.price, span[class*="price"]')
                    img_elem = item.select_one('img')

                    if title_elem:
                        title = title_elem.get_text(strip=True)
                        price = price_elem.get_text(strip=True) if price_elem else "N/A"
                        img_url = img_elem.get('src') if img_elem else ""

                        if title and not any(p['title'] == title for p in products):
                            products.append({
                                "store": "Modus",
                                "title": title,
                                "price": price,
                                "image_url": img_url
                            })
                    if len(products) >= 10:
                        break
        except Exception as e:
            print(f"Error scraping Modus: {e}")

        return products