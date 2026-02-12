# NOTE: AI Tutor is a future enhancement (PRD Section 11).
# This is a placeholder — not part of the core MVP.

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from .services import MockAIService

class ChatView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        """
        Handle chat messages.
        Expects: { "message": "user question", "context": { "videoId": 1, ... } }
        """
        message = request.data.get('message')
        context = request.data.get('context', {})

        if not message:
            return Response({"error": "Message is required"}, status=status.HTTP_400_BAD_REQUEST)

        # In a real app, we would pass the user, course context, and chat history here
        # For now, we use the Mock Service
        response_data = MockAIService.get_response(message, context)

        return Response(response_data, status=status.HTTP_200_OK)
