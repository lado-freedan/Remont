from urllib.parse import quote, urljoin

import cloudscraper
from bs4 import BeautifulSoup

MAX_RESULTS = 10
TIMEOUT = 10

_scraper = cloudscraper.create_scraper()


def _fetch(url):
    try:
        response = _scraper.get(url, timeout=TIMEOUT)
    except Exception as e:
        print(f"Request failed for {url}: {e}")
        return None
    if response.status_code != 200:
        print(f"{url} -> status {response.status_code}")
        return None
    return BeautifulSoup(response.content, "html.parser")


def _image_of(card, base):
    img = card.select_one("img") if card else None
    if not img:
        return ""
    src = img.get("src") or img.get("data-src") or img.get("data-original") or ""
    return urljoin(base, src) if src else ""


def scrape_modus(query):
    base = "https://modus.ge"
    soup = _fetch(f"{base}/en/Search/{quote(query)}")
    if soup is None:
        return []

    products = []
    for a in soup.select("a.product_title")[:MAX_RESULTS]:
        wrap = a.find_parent(class_="product-content-wrap")
        card = wrap.parent if wrap else a.parent
        price_elem = card.select_one(".product-price")

        products.append({
            "store": "Modus",
            "title": a.get_text(strip=True),
            "price": f"{price_elem.get_text(strip=True)} GEL" if price_elem else "N/A",
            "image_url": _image_of(card, base),
            "url": urljoin(base, a["href"]),
        })
    return products


def scrape_domino(query):
    base = "https://domino.com.ge"
    soup = _fetch(f"{base}/ge/index.php?route=product/search&search={quote(query)}")
    if soup is None:
        return []

    products = []
    for card in soup.select(".product-thumb, .product-layout")[:MAX_RESULTS]:
        title_elem = card.select_one(".caption a, .product-title a, h4 a")
        if not title_elem:
            continue
        price_elem = card.select_one(".price-new, .price")

        products.append({
            "store": "Domino",
            "title": title_elem.get_text(strip=True),
            "price": price_elem.get_text(strip=True) if price_elem else "N/A",
            "image_url": _image_of(card, base),
            "url": urljoin(base, title_elem.get("href", "")),
        })
    return products


class HardwareStoreScraper:
    @staticmethod
    def scrape_modus(query):
        return scrape_modus(query)

    @staticmethod
    def scrape_domino(query):
        return scrape_domino(query)