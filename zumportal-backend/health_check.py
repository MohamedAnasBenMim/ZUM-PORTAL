from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView


class HealthCheck(APIView):
    def get(self, request):
        """
        Handles HTTP GET requests to retrieve the health status of the service.

        Parameters:
            request (Request): The incoming HTTP request.

        Returns:
            Response: A JSON response containing the health status of the service.
        """
        healthStatus = {
            'status': 'healthy',
            'message': 'Service is up and running',
        }
        return Response(healthStatus, status=status.HTTP_200_OK)
