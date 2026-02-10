from rest_framework import views, permissions, status
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import CourseCompletion
from apps.courses.models import Course
from .utils import generate_certificate_pdf

class CertificateView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, course_id):
        course = get_object_or_404(Course, id=course_id)
        
        # Check if already generated
        completion, created = CourseCompletion.objects.get_or_create(user=request.user, course=course)
        
        if not completion.certificate_file:
            # Generate PDF
            filename, file_content = generate_certificate_pdf(request.user, course)
            completion.certificate_file.save(filename, file_content)
            completion.save()
            
        return Response({
            "message": "Certificate ready",
            "download_url": request.build_absolute_uri(completion.certificate_file.url)
        })

class CertificateListView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        completions = CourseCompletion.objects.filter(user=request.user).exclude(certificate_file='')
        data = []
        for c in completions:
            data.append({
                'id': c.id,
                'course_title': c.course.title,
                'completed_at': c.completed_at,
                'download_url': request.build_absolute_uri(c.certificate_file.url)
            })
        return Response(data)

class CertificateDeleteView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, pk):
        completion = get_object_or_404(CourseCompletion, id=pk, user=request.user)
        completion.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
