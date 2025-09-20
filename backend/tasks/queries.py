import graphene
from graphene_django import DjangoObjectType
from django.db.models import Q
from datetime import datetime, date
import time
import logging
from .models import Task, TaskComment
from .types import TaskType, TaskCommentType
from projects.models import Project
from project_management.middleware import get_organization_from_context, validate_organization_access, performance_monitor, log_performance_metric

logger = logging.getLogger(__name__)

class TaskQuery(graphene.ObjectType):
    all_tasks = graphene.List(
        TaskType, 
        project_id=graphene.ID(),
        search=graphene.String(),
        status=graphene.List(graphene.String),
        assignee_email=graphene.List(graphene.String),
        priority=graphene.List(graphene.String),
        due_date_from=graphene.DateTime(),
        due_date_to=graphene.DateTime(),
        created_date_from=graphene.DateTime(),
        created_date_to=graphene.DateTime(),
        tags=graphene.List(graphene.String)
    )
    task = graphene.Field(TaskType, id=graphene.ID())
    tasks_by_project = graphene.List(TaskType, project_id=graphene.ID(required=True))
    tasks_by_status = graphene.List(TaskType, status=graphene.String())
    task_comments = graphene.List(TaskCommentType, task_id=graphene.ID(required=True))

    @performance_monitor
    def resolve_all_tasks(self, info, project_id=None, search=None, status=None, assignee_email=None, 
                         priority=None, due_date_from=None, due_date_to=None, 
                         created_date_from=None, created_date_to=None, tags=None):
        start_time = time.time()
        organization = get_organization_from_context(info)
        
        # Start with base queryset
        if project_id:
            # Validate that the project belongs to the current organization
            try:
                project = Project.objects.get(id=project_id)
                validate_organization_access(info, project.organization)
                queryset = Task.objects.filter(project_id=project_id)
            except Project.DoesNotExist:
                return Task.objects.none()
        else:
            # Return all tasks for the current organization
            queryset = Task.objects.filter(project__organization=organization)
        
        # Apply filters
        filters = Q()
        
        # Search filter
        if search:
            filters &= Q(
                Q(title__icontains=search) |
                Q(description__icontains=search) |
                Q(assignee_email__icontains=search)
            )
        
        # Status filter
        if status:
            filters &= Q(status__in=status)
        
        # Assignee filter
        if assignee_email:
            filters &= Q(assignee_email__in=assignee_email)
        
        # Priority filter (if we add priority field to Task model)
        # if priority:
        #     filters &= Q(priority__in=priority)
        
        # Due date range filter
        if due_date_from:
            filters &= Q(due_date__gte=due_date_from)
        if due_date_to:
            filters &= Q(due_date__lte=due_date_to)
        
        # Created date range filter
        if created_date_from:
            filters &= Q(created_at__gte=created_date_from)
        if created_date_to:
            filters &= Q(created_at__lte=created_date_to)
        
        # Tags filter (if we add tags field to Task model)
        # if tags:
        #     filters &= Q(tags__overlap=tags)
        
        result = queryset.filter(filters).distinct()
        
        # Log performance metrics
        duration = time.time() - start_time
        result_count = result.count() if hasattr(result, 'count') else len(result)
        log_performance_metric(
            'resolve_all_tasks',
            duration * 1000,
            extra_data={
                'result_count': result_count,
                'project_id': project_id,
                'has_search': bool(search),
                'has_filters': bool(status or assignee_email or due_date_from or due_date_to or created_date_from or created_date_to)
            }
        )
        
        return result

    def resolve_task(self, info, id):
        organization = get_organization_from_context(info)
        
        try:
            task = Task.objects.get(id=id)
            validate_organization_access(info, task.project.organization)
            return task
        except Task.DoesNotExist:
            return None

    def resolve_tasks_by_project(self, info, project_id):
        organization = get_organization_from_context(info)
        
        try:
            project = Project.objects.get(id=project_id)
            validate_organization_access(info, project.organization)
            return Task.objects.filter(project_id=project_id)
        except Project.DoesNotExist:
            return Task.objects.none()

    def resolve_tasks_by_status(self, info, status):
        organization = get_organization_from_context(info)
        
        # Only return tasks from the current organization
        return Task.objects.filter(
            project__organization=organization,
            status=status
        )

    def resolve_task_comments(self, info, task_id):
        organization = get_organization_from_context(info)
        
        try:
            task = Task.objects.get(id=task_id)
            validate_organization_access(info, task.project.organization)
            return TaskComment.objects.filter(task_id=task_id)
        except Task.DoesNotExist:
            return TaskComment.objects.none()
