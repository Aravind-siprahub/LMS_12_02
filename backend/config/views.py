from django.http import HttpResponse

def api_root(request):
    html_content = """
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>LLT Backend</title>
        <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #f0f2f5; color: #1f2937; }
            .card { background: white; padding: 2rem; border-radius: 1rem; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); max-width: 500px; text-align: center; }
            h1 { color: #4f46e5; margin-bottom: 0.5rem; }
            p { color: #4b5563; line-height: 1.5; }
            .btn { display: inline-block; background: #4f46e5; color: white; padding: 0.75rem 1.5rem; text-decoration: none; border-radius: 0.5rem; font-weight: 600; margin-top: 1.5rem; transition: background 0.2s; }
            .btn:hover { background: #4338ca; }
            .code { background: #f3f4f6; padding: 0.2rem 0.4rem; border-radius: 0.25rem; font-family: monospace; font-size: 0.9em; }
        </style>
    </head>
    <body>
        <div class="card">
            <h1>Backend is Running! 🚀</h1>
            <p>You are viewing the <strong>Django Backend API</strong>.</p>
            <p>To use the application, please open the <strong>React Frontend</strong>.</p>
            
            <a href="http://localhost:5173" class="btn">Go to App (Frontend)</a>
            
            <p style="margin-top: 2rem; font-size: 0.875rem; color: #6b7280;">
                If the link doesn't work, make sure you promised to run:
                <br>
                <code class="code">cd frontend && npm run dev</code>
            </p>
        </div>
    </body>
    </html>
    """
    return HttpResponse(html_content)
