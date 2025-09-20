"""
Database Performance Tests

This module contains performance tests for database operations
to ensure optimal query performance and identify potential bottlenecks.
"""

import pytest
import time
from django.test import TestCase
from django.db import connection
from django.db.models import Q
from django.contrib.auth.models import User
from organizations.models import Organization
from projects.models import Project
from tasks.models import Task, TaskComment


class DatabasePerformanceTestCase(TestCase):
    """Test database performance for various operations."""

    def setUp(self):
        """Set up test data for performance testing."""
        # Create test organization
        self.organization = Organization.objects.create(
            name="Test Organization",
            slug="test-org",
            contact_email="test@example.com"
        )

        # Create test projects
        self.projects = []
        for i in range(10):
            project = Project.objects.create(
                organization=self.organization,
                name=f"Test Project {i}",
                description=f"Description for project {i}",
                status="ACTIVE"
            )
            self.projects.append(project)

        # Create test tasks
        self.tasks = []
        for project in self.projects:
            for i in range(20):  # 20 tasks per project
                task = Task.objects.create(
                    project=project,
                    title=f"Task {i} for {project.name}",
                    description=f"Description for task {i}",
                    status="TODO",
                    assignee_email=f"user{i}@example.com"
                )
                self.tasks.append(task)

        # Create test comments
        for task in self.tasks[:50]:  # Comments for first 50 tasks
            for i in range(5):  # 5 comments per task
                TaskComment.objects.create(
                    task=task,
                    content=f"Comment {i} for task {task.title}",
                    author_email=f"commenter{i}@example.com"
                )

    def test_organization_query_performance(self):
        """Test organization query performance."""
        start_time = time.time()
        
        organizations = Organization.objects.all()
        list(organizations)  # Force evaluation
        
        end_time = time.time()
        duration = end_time - start_time
        
        # Should complete in less than 100ms
        assert duration < 0.1, f"Organization query took {duration:.3f}s, expected < 0.1s"
        
        # Check query count
        assert len(connection.queries) <= 2, f"Too many queries: {len(connection.queries)}"

    def test_project_query_performance(self):
        """Test project query performance with organization filter."""
        start_time = time.time()
        
        projects = Project.objects.filter(organization=self.organization)
        list(projects)  # Force evaluation
        
        end_time = time.time()
        duration = end_time - start_time
        
        # Should complete in less than 50ms
        assert duration < 0.05, f"Project query took {duration:.3f}s, expected < 0.05s"
        
        # Check query count
        assert len(connection.queries) <= 2, f"Too many queries: {len(connection.queries)}"

    def test_task_query_performance(self):
        """Test task query performance with project filter."""
        start_time = time.time()
        
        tasks = Task.objects.filter(project__organization=self.organization)
        list(tasks)  # Force evaluation
        
        end_time = time.time()
        duration = end_time - start_time
        
        # Should complete in less than 200ms
        assert duration < 0.2, f"Task query took {duration:.3f}s, expected < 0.2s"
        
        # Check query count
        assert len(connection.queries) <= 3, f"Too many queries: {len(connection.queries)}"

    def test_complex_filter_performance(self):
        """Test complex filter query performance."""
        start_time = time.time()
        
        # Complex query with multiple filters
        tasks = Task.objects.filter(
            project__organization=self.organization,
            status__in=["TODO", "IN_PROGRESS"],
            assignee_email__icontains="user"
        ).select_related('project', 'project__organization')
        
        list(tasks)  # Force evaluation
        
        end_time = time.time()
        duration = end_time - start_time
        
        # Should complete in less than 300ms
        assert duration < 0.3, f"Complex filter query took {duration:.3f}s, expected < 0.3s"
        
        # Check query count (should be optimized with select_related)
        assert len(connection.queries) <= 2, f"Too many queries: {len(connection.queries)}"

    def test_search_performance(self):
        """Test search query performance."""
        start_time = time.time()
        
        # Search query
        tasks = Task.objects.filter(
            Q(title__icontains="Task") |
            Q(description__icontains="Description") |
            Q(assignee_email__icontains="user")
        ).select_related('project')
        
        list(tasks)  # Force evaluation
        
        end_time = time.time()
        duration = end_time - start_time
        
        # Should complete in less than 500ms
        assert duration < 0.5, f"Search query took {duration:.3f}s, expected < 0.5s"

    def test_comment_query_performance(self):
        """Test comment query performance with task relationship."""
        start_time = time.time()
        
        comments = TaskComment.objects.filter(
            task__project__organization=self.organization
        ).select_related('task', 'task__project')
        
        list(comments)  # Force evaluation
        
        end_time = time.time()
        duration = end_time - start_time
        
        # Should complete in less than 200ms
        assert duration < 0.2, f"Comment query took {duration:.3f}s, expected < 0.2s"

    def test_bulk_create_performance(self):
        """Test bulk create performance."""
        start_time = time.time()
        
        # Create multiple tasks in bulk
        new_tasks = []
        for i in range(100):
            task = Task(
                project=self.projects[0],
                title=f"Bulk Task {i}",
                description=f"Bulk description {i}",
                status="TODO",
                assignee_email=f"bulk{i}@example.com"
            )
            new_tasks.append(task)
        
        Task.objects.bulk_create(new_tasks)
        
        end_time = time.time()
        duration = end_time - start_time
        
        # Should complete in less than 1 second
        assert duration < 1.0, f"Bulk create took {duration:.3f}s, expected < 1.0s"

    def test_bulk_update_performance(self):
        """Test bulk update performance."""
        # First create some tasks to update
        tasks_to_update = []
        for i in range(50):
            task = Task.objects.create(
                project=self.projects[0],
                title=f"Update Task {i}",
                description=f"Update description {i}",
                status="TODO",
                assignee_email=f"update{i}@example.com"
            )
            tasks_to_update.append(task)
        
        start_time = time.time()
        
        # Bulk update
        Task.objects.filter(
            id__in=[task.id for task in tasks_to_update]
        ).update(status="IN_PROGRESS")
        
        end_time = time.time()
        duration = end_time - start_time
        
        # Should complete in less than 500ms
        assert duration < 0.5, f"Bulk update took {duration:.3f}s, expected < 0.5s"

    def test_aggregation_performance(self):
        """Test aggregation query performance."""
        start_time = time.time()
        
        # Count tasks by status
        from django.db.models import Count
        task_counts = Task.objects.filter(
            project__organization=self.organization
        ).values('status').annotate(count=Count('id'))
        
        list(task_counts)  # Force evaluation
        
        end_time = time.time()
        duration = end_time - start_time
        
        # Should complete in less than 200ms
        assert duration < 0.2, f"Aggregation query took {duration:.3f}s, expected < 0.2s"

    def test_nested_query_performance(self):
        """Test nested query performance."""
        start_time = time.time()
        
        # Nested query with multiple levels
        tasks_with_comments = Task.objects.filter(
            project__organization=self.organization,
            comments__isnull=False
        ).select_related(
            'project',
            'project__organization'
        ).prefetch_related('comments')
        
        list(tasks_with_comments)  # Force evaluation
        
        end_time = time.time()
        duration = end_time - start_time
        
        # Should complete in less than 300ms
        assert duration < 0.3, f"Nested query took {duration:.3f}s, expected < 0.3s"
        
        # Check query count (should be optimized with prefetch_related)
        assert len(connection.queries) <= 3, f"Too many queries: {len(connection.queries)}"

    def test_database_connection_performance(self):
        """Test database connection performance."""
        start_time = time.time()
        
        # Test connection
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            cursor.fetchone()
        
        end_time = time.time()
        duration = end_time - start_time
        
        # Should complete in less than 50ms
        assert duration < 0.05, f"Database connection took {duration:.3f}s, expected < 0.05s"

    def tearDown(self):
        """Clean up after tests."""
        # Clear query log
        connection.queries.clear()
