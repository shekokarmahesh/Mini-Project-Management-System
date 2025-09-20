import os
import django
from datetime import date, datetime

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'project_management.settings')
django.setup()

from organizations.models import Organization
from projects.models import Project
from tasks.models import Task

def create_multi_tenant_test_data():
    print("Creating multi-tenant test data...")

    # Create two organizations
    org1, created = Organization.objects.get_or_create(
        slug='acme-corp',
        defaults={
            'name': 'ACME Corp',
            'contact_email': 'admin@acme-corp.com'
        }
    )
    print(f"Organization 1: {org1.name} ({'created' if created else 'already exists'})")

    org2, created = Organization.objects.get_or_create(
        slug='tech-startup',
        defaults={
            'name': 'Tech Startup Inc',
            'contact_email': 'admin@tech-startup.com'
        }
    )
    print(f"Organization 2: {org2.name} ({'created' if created else 'already exists'})")

    # Create projects for ACME Corp
    project1, created = Project.objects.get_or_create(
        name='E-commerce Platform',
        organization=org1,
        defaults={
            'description': 'Modern online shopping platform with advanced features',
            'status': 'ACTIVE',
            'due_date': '2024-02-15'
        }
    )
    print(f"ACME Project 1: {project1.name} ({'created' if created else 'already exists'})")

    project2, created = Project.objects.get_or_create(
        name='Mobile App Redesign',
        organization=org1,
        defaults={
            'description': 'Complete UI/UX overhaul of our mobile application',
            'status': 'ACTIVE',
            'due_date': '2024-03-01'
        }
    )
    print(f"ACME Project 2: {project2.name} ({'created' if created else 'already exists'})")

    # Create projects for Tech Startup
    project3, created = Project.objects.get_or_create(
        name='AI Chatbot Development',
        organization=org2,
        defaults={
            'description': 'Build intelligent chatbot for customer support',
            'status': 'ACTIVE',
            'due_date': '2024-02-28'
        }
    )
    print(f"Tech Startup Project 1: {project3.name} ({'created' if created else 'already exists'})")

    project4, created = Project.objects.get_or_create(
        name='Data Analytics Dashboard',
        organization=org2,
        defaults={
            'description': 'Real-time analytics dashboard for business metrics',
            'status': 'COMPLETED',
            'due_date': '2024-01-15'
        }
    )
    print(f"Tech Startup Project 2: {project4.name} ({'created' if created else 'already exists'})")

    # Create tasks for ACME Corp projects
    task1, created = Task.objects.get_or_create(
        title='Design landing page wireframes',
        project=project1,
        defaults={
            'description': 'Create wireframes for the new landing page with user journey mapping',
            'status': 'TODO',
            'assignee_email': 'sarah@acme-corp.com',
            'due_date': datetime(2024, 1, 25)
        }
    )
    print(f"ACME Task 1: {task1.title} ({'created' if created else 'already exists'})")

    task2, created = Task.objects.get_or_create(
        title='Implement user authentication',
        project=project1,
        defaults={
            'description': 'Set up secure user login and registration system',
            'status': 'IN_PROGRESS',
            'assignee_email': 'alex@acme-corp.com',
            'due_date': datetime(2024, 1, 30)
        }
    )
    print(f"ACME Task 2: {task2.title} ({'created' if created else 'already exists'})")

    task3, created = Task.objects.get_or_create(
        title='Mobile responsive testing',
        project=project2,
        defaults={
            'description': 'Test application across different mobile devices and screen sizes',
            'status': 'DONE',
            'assignee_email': 'jordan@acme-corp.com',
            'due_date': datetime(2024, 2, 10)
        }
    )
    print(f"ACME Task 3: {task3.title} ({'created' if created else 'already exists'})")

    # Create tasks for Tech Startup projects
    task4, created = Task.objects.get_or_create(
        title='Train NLP model for chatbot',
        project=project3,
        defaults={
            'description': 'Develop and train natural language processing model',
            'status': 'IN_PROGRESS',
            'assignee_email': 'ml-engineer@tech-startup.com',
            'due_date': datetime(2024, 2, 20)
        }
    )
    print(f"Tech Startup Task 1: {task4.title} ({'created' if created else 'already exists'})")

    task5, created = Task.objects.get_or_create(
        title='Create dashboard UI components',
        project=project4,
        defaults={
            'description': 'Build reusable UI components for analytics dashboard',
            'status': 'DONE',
            'assignee_email': 'frontend@tech-startup.com',
            'due_date': datetime(2024, 1, 10)
        }
    )
    print(f"Tech Startup Task 2: {task5.title} ({'created' if created else 'already exists'})")

    print("\n" + "="*50)
    print("MULTI-TENANT TEST DATA SUMMARY")
    print("="*50)
    print(f"Organizations: {Organization.objects.count()}")
    print(f"Projects: {Project.objects.count()}")
    print(f"Tasks: {Task.objects.count()}")
    print("\nOrganization Breakdown:")
    print(f"ACME Corp: {Project.objects.filter(organization=org1).count()} projects, {Task.objects.filter(project__organization=org1).count()} tasks")
    print(f"Tech Startup: {Project.objects.filter(organization=org2).count()} projects, {Task.objects.filter(project__organization=org2).count()} tasks")
    print("\nTest with different organization headers:")
    print("Header: x-organization-slug: acme-corp")
    print("Header: x-organization-slug: tech-startup")

if __name__ == '__main__':
    create_multi_tenant_test_data()
