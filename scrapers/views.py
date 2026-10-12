from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from .services import HardwareStoreScraper


class MaterialSearchAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        query = request.query_params.get("q", "")
        store = request.query_params.get("store", "all").lower()

        if not query:
            return Response(
                {"error": 'Query parameter "q" is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        results = []
        if store in ["domino", "all"]:
            results.extend(HardwareStoreScraper.scrap_domino(query))
        if store in ["modus", "all"]:
            results.extend(HardwareStoreScraper.scrap_modus(query))

        return Response({
            "query": query,
            "count": len(results),
            "results": results
        }, status=status.HTTP_200_OK)