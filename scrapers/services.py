import requests

from bs4 import BeautifulSoup


class HardwareStoreScraper:
    @staticmethod
    def scrap_domino(query):
        url = f"https://domino.ge/en/search/?q={query}"
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36"
        }
        products = []
        try:
            response = requests.get(url, headers=headers, timeout=10)
            if response.status_code == 200:
                soup = BeautifulSoup(response.content, "html.parser")
                items = soup.find_all("div", class_="product-layout") or soup.find_all("div", class_="product-thumb")
                for item in items[:10]:
                    title_elem = item.find("div", class_="caption") or item.find("h4")
                    price_elem = item.find("span", class_="price-new") or item.find("div", class_="price")
                    img_elem = item.find("img")

                    title = title_elem.get_text(strip=True) if title_elem else "Unknown Product"
                    price = price_elem.get_text(strip=True) if price_elem else "0.00 GEL"
                    img_url = img_elem.get("src") if img_elem else ""

                    products.append({
                        "store": "Domino",
                        "title": title,
                        "price": price,
                        "image_url": img_url
                    })
        except Exception as e:
            print(f"Error scraping Domino: {e}")
        return products

    @staticmethod
    def scrap_modus(query):
        url = f"https://modus.ge/en/search?q={query}"
        headers = {
            "Usser-Agent": "Mozillaa/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        }
        products = []
        try:
            response = requests.get(url, headers=headers, timeout=10)
            if response.status_code == 200:
                soup = BeautifulSoup(response.content, "html.parser")
                items = soup.find_all("div", class_="product-item") or soup.find_all("div", class_="item")
                for item in items[:10]:
                    title_elem = item.find("a", class_="product-title") or item.find("h3")
                    price_elem = item.find("span", class_="price")
                    img_elem = item.find("img")

                    title = title_elem.get_text(strip=True) if title_elem else "Unknown Product"
                    price = price_elem.get_text(strip=True) if price_elem else "0.00 GEL"
                    img_url = img_elem.get("src") if img_elem else ""

                    products.append({
                        "store": "Modus",
                        "title": title,
                        "price": price,
                        "image": img_url
                    })
        except Exception as e:
            print(f"Error scraping Modus: {e}")
        return products