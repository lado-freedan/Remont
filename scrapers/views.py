from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from django.core.cache import cache
import hashlib

from .services import HardwareStoreScraper


class MaterialSearchAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        query = request.query_params.get("q", "").strip()
        if not query:
            return Response({"error": "Query paarameter 'q' is required."}, status=status.HTTP_400_BAD_REQUEST)

        query_hash = hashlib.md5(query.encode("utf-8")).hexdigest()
        cach_key = f"scraper:search:{query_hash}"

        caached_result = cache.get(cach_key)
        if caached_result:
            return Response({"results": caached_result, "source": "cache"})

        modus_results = HardwareStoreScraper.scrape_modus(query)
        domino_result = HardwareStoreScraper.scrape_domino(query)

        combined_results = modus_results + domino_result

        cache.set(cach_key, combined_results, timeout=21600)

        return Response({"results": combined_results, "sourse": "live"})