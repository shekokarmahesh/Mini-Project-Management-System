from django.http import HttpResponse
from django.shortcuts import render

def home(request):
    """Simple homepage view"""
    return HttpResponse("""
    <html>
    <head>
        <title>Project Management System</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; }
            .container { max-width: 800px; margin: 0 auto; }
            h1 { color: #333; }
            .links { margin: 20px 0; }
            .links a { display: inline-block; margin: 10px 20px 10px 0; padding: 10px 20px; 
                      background: #007bff; color: white; text-decoration: none; border-radius: 5px; }
            .links a:hover { background: #0056b3; }
            .info { background: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🚀 Project Management System</h1>
            <p>Welcome to your Django backend with GraphQL API!</p>
            
            <div class="links">
                <a href="/admin/">Django Admin</a>
                <a href="/graphql/">GraphQL Playground</a>
            </div>
            
            <div class="info">
                <h3>📋 Available Endpoints:</h3>
                <ul>
                    <li><strong>/admin/</strong> - Django admin interface</li>
                    <li><strong>/graphql/</strong> - GraphQL API with interactive playground</li>
                </ul>
                
                <h3>🗄️ Database Models:</h3>
                <ul>
                    <li><strong>Organization</strong> - Manage organizations</li>
                    <li><strong>Project</strong> - Manage projects within organizations</li>
                    <li><strong>Task</strong> - Manage tasks within projects</li>
                    <li><strong>TaskComment</strong> - Add comments to tasks</li>
                </ul>
                
                <h3>🔧 GraphQL Queries Available:</h3>
                <ul>
                    <li><code>allOrganizations</code> - Get all organizations</li>
                    <li><code>allProjects</code> - Get all projects</li>
                    <li><code>allTasks</code> - Get all tasks</li>
                </ul>
            </div>
        </div>
    </body>
    </html>
    """)
