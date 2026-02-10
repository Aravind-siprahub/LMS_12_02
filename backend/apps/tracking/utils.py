from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import landscape, letter
from reportlab.lib.units import inch
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
import io
import os

def generate_certificate_pdf(user_name, course_title, date_str):
    """
    Generates a PDF certificate in memory.
    """
    buffer = io.BytesIO()
    c = canvas.Canvas(buffer, pagesize=landscape(letter))
    width, height = landscape(letter)

    # Background
    c.setFillColor(HexColor('#f8fafc'))
    c.rect(0, 0, width, height, fill=True, stroke=False)
    
    # Border
    c.setStrokeColor(HexColor('#4f46e5')) # Indigo-600
    c.setLineWidth(10)
    c.rect(0.5*inch, 0.5*inch, width-1*inch, height-1*inch)

    # Content
    c.setFillColor(HexColor('#1e293b')) # Slate-800
    c.setFont("Helvetica-Bold", 40)
    c.drawCentredString(width/2, height - 2.5*inch, "Certificate of Completion")

    c.setFont("Helvetica", 24)
    c.setFillColor(HexColor('#64748b')) # Slate-500
    c.drawCentredString(width/2, height - 3.5*inch, "This certifies that")

    c.setFont("Helvetica-Bold", 32)
    c.setFillColor(HexColor('#4f46e5')) # Indigo-600
    c.drawCentredString(width/2, height - 4.5*inch, user_name)

    c.setFont("Helvetica", 24)
    c.setFillColor(HexColor('#64748b'))
    c.drawCentredString(width/2, height - 5.5*inch, f"has successfully completed the course")

    c.setFont("Helvetica-Bold", 28)
    c.setFillColor(HexColor('#1e293b'))
    c.drawCentredString(width/2, height - 6.5*inch, course_title)

    c.setFont("Helvetica", 18)
    c.setFillColor(HexColor('#94a3b8'))
    c.drawCentredString(width/2, 1.5*inch, f"Date: {date_str}  |  InsightEd Learning Platform")

    c.showPage()
    c.save()
    
    buffer.seek(0)
    return buffer

from apps.tracking.models import VideoProgress, CourseCompletion
from apps.courses.models import Course

def check_and_award_certificate(user, course):
    """
    Checks if the user has completed all videos in the course.
    If so, creates a CourseCompletion record.
    """
    modules = course.modules.all()
    all_videos = []
    for module in modules:
        all_videos.extend(module.videos.all())
    
    if not all_videos:
        return None 
        
    # Check progress for each video
    completed_count = VideoProgress.objects.filter(
        user=user, 
        video__in=all_videos, 
        is_completed=True
    ).count()

    if completed_count == len(all_videos):
        # Create completion record if it doesn't exist
        completion, created = CourseCompletion.objects.get_or_create(
            user=user,
            course=course
        )
        return completion
    return None
