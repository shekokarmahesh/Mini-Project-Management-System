#!/usr/bin/env python
import os
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'project_management.settings')
django.setup()

from organizations.models import Organization
from projects.models import Project
from tasks.models import Task

def create_test_data():
    # Create organization
    org, created = Organization.objects.get_or_create(
        slug='acme-corp',
        defaults={'name': 'ACME Corp'}
    )
    print(f"Organization: {org.name} ({'created' if created else 'already exists'})")

    # Create projects
    project1, created = Project.objects.get_or_create(
        name='E-commerce Platform',
        organization=org,
        defaults={
            'description': 'Modern online shopping platform with advanced features',
            'status': 'ACTIVE',
            'due_date': '2024-02-15'
        }
    )
    print(f"Project 1: {project1.name} ({'created' if created else 'already exists'})")

    project2, created = Project.objects.get_or_create(
        name='Mobile App Redesign',
        organization=org,
        defaults={
            'description': 'Complete UI/UX overhaul of our mobile application',
            'status': 'ACTIVE',
            'due_date': '2024-03-01'
        }
    )
    print(f"Project 2: {project2.name} ({'created' if created else 'already exists'})")

    # Create tasks
    task1, created = Task.objects.get_or_create(
        title='Design landing page wireframes',
        project=project1,
        defaults={
            'description': 'Create wireframes for the new landing page with user journey mapping',
            'status': 'TODO',
            'assignee_email': 'sarah@company.com',
            'due_date': '2024-01-25'
        }
    )
    print(f"Task 1: {task1.title} ({'created' if created else 'already exists'})")

    task2, created = Task.objects.get_or_create(
        title='Implement user authentication',
        project=project1,
        defaults={
            'description': 'Set up secure user login and registration system',
            'status': 'IN_PROGRESS',
            'assignee_email': 'alex@company.com',
            'due_date': '2024-01-30'
        }
    )
    print(f"Task 2: {task2.title} ({'created' if created else 'already exists'})")

    task3, created = Task.objects.get_or_create(
        title='Mobile responsive testing',
        project=project2,
        defaults={
            'description': 'Test application across different mobile devices and screen sizes',
            'status': 'DONE',
            'assignee_email': 'jordan@company.com',
            'due_date': '2024-02-10'
        }
    )
    print(f"Task 3: {task3.title} ({'created' if created else 'already exists'})")

    print("\nTest data created successfully!")
    print(f"Organization: {org.name} (ID: {org.id})")
    print(f"Projects: {Project.objects.filter(organization=org).count()}")
    print(f"Tasks: {Task.objects.filter(project__organization=org).count()}")

if __name__ == '__main__':
    create_test_data()
