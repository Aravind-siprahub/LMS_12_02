from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import CourseCompletion
from .utils import generate_certificate_pdf
from django.http import HttpResponse
from datetime import datetime
from apps.courses.models import Course
from django.shortcuts import get_object_or_404

class DownloadCertificateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, course_id):
        course = get_object_or_404(Course, id=course_id)
        
        # Check completion
        completion = CourseCompletion.objects.filter(user=request.user, course=course).first()
        if not completion:
            return Response({"error": "Course not completed. Please finish all videos to unlock your certificate."}, status=403)
        
        # Generate PDF
        pdf_buffer = generate_certificate_pdf(
            request.user.username,
            course.title,
            datetime.now().strftime("%B %d, %Y")
        )

        response = HttpResponse(pdf_buffer, content_type='application/pdf')
        filename = f"Certificate_{course.title.replace(' ', '_')}.pdf"
        response['Content-Disposition'] = f'attachment; filename="{filename}"'
        return response
