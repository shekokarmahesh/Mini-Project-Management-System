import graphene
from graphene_django import DjangoObjectType
from .models import Task, TaskComment
from .types import TaskType, TaskCommentType
from projects.models import Project
from project_management.middleware import get_organization_from_context, validate_organization_access

class TaskQuery(graphene.ObjectType):
    all_tasks = graphene.List(TaskType, project_id=graphene.ID())
    task = graphene.Field(TaskType, id=graphene.ID())
    tasks_by_project = graphene.List(TaskType, project_id=graphene.ID(required=True))
    tasks_by_status = graphene.List(TaskType, status=graphene.String())
    task_comments = graphene.List(TaskCommentType, task_id=graphene.ID(required=True))

    def resolve_all_tasks(self, info, project_id=None):
        organization = get_organization_from_context(info)
        
        if project_id:
            # Validate that the project belongs to the current organization
            try:
                project = Project.objects.get(id=project_id)
                validate_organization_access(info, project.organization)
                return Task.objects.filter(project_id=project_id)
            except Project.DoesNotExist:
                return Task.objects.none()
        else:
            # Return all tasks for the current organization
            return Task.objects.filter(project__organization=organization)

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
