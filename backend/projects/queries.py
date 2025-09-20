import graphene
from graphene_django import DjangoObjectType
from django.core.exceptions import PermissionDenied
from .models import Project
from .types import ProjectType
from .statistics import ProjectStatistics, OrganizationStatistics
from organizations.models import Organization
from project_management.middleware import get_organization_from_context, validate_organization_access

class ProjectQuery(graphene.ObjectType):
    all_projects = graphene.List(ProjectType, organization_slug=graphene.String())
    project = graphene.Field(ProjectType, id=graphene.ID())
    projects_by_organization = graphene.List(ProjectType, organization_id=graphene.ID())
    project_statistics = graphene.Field(ProjectStatistics, project_id=graphene.ID(required=True))
    organization_statistics = graphene.Field(OrganizationStatistics, organization_id=graphene.ID(required=True))

    def resolve_all_projects(self, info, organization_slug=None):
        organization = get_organization_from_context(info)
        
        # Use organization from context if no slug provided
        if organization_slug:
            try:
                org = Organization.objects.get(slug=organization_slug)
                validate_organization_access(info, org)
                return Project.objects.filter(organization=org)
            except Organization.DoesNotExist:
                return Project.objects.none()
        else:
            # Return projects for the current organization
            return Project.objects.filter(organization=organization)

    def resolve_project(self, info, id):
        organization = get_organization_from_context(info)
        
        try:
            project = Project.objects.get(id=id)
            validate_organization_access(info, project.organization)
            return project
        except Project.DoesNotExist:
            return None

    def resolve_projects_by_organization(self, info, organization_id):
        organization = get_organization_from_context(info)
        
        # Validate that the requested organization matches current context
        if str(organization.id) != str(organization_id):
            raise PermissionDenied("Access denied: Organization mismatch")
        
        return Project.objects.filter(organization_id=organization_id)

    def resolve_project_statistics(self, info, project_id):
        organization = get_organization_from_context(info)
        
        try:
            project = Project.objects.get(id=project_id)
            validate_organization_access(info, project.organization)
            
            total = project.task_set.count()
            completed = project.task_set.filter(status='DONE').count()
            in_progress = project.task_set.filter(status='IN_PROGRESS').count()
            todo = project.task_set.filter(status='TODO').count()
            
            completion_rate = (completed / total * 100) if total > 0 else 0
            
            return ProjectStatistics(
                total_tasks=total,
                completed_tasks=completed,
                in_progress_tasks=in_progress,
                todo_tasks=todo,
                completion_rate=completion_rate
            )
        except Project.DoesNotExist:
            return None

    def resolve_organization_statistics(self, info, organization_id):
        current_organization = get_organization_from_context(info)
        
        # Validate that the requested organization matches current context
        if str(current_organization.id) != str(organization_id):
            raise PermissionDenied("Access denied: Organization mismatch")
        
        try:
            organization = Organization.objects.get(id=organization_id)
            
            # Project statistics
            total_projects = organization.project_set.count()
            active_projects = organization.project_set.filter(status='ACTIVE').count()
            completed_projects = organization.project_set.filter(status='COMPLETED').count()
            on_hold_projects = organization.project_set.filter(status='ON_HOLD').count()
            
            # Task statistics across all projects
            all_tasks = organization.project_set.all().values_list('task', flat=True)
            from tasks.models import Task
            tasks = Task.objects.filter(id__in=all_tasks)
            
            total_tasks = tasks.count()
            completed_tasks = tasks.filter(status='DONE').count()
            in_progress_tasks = tasks.filter(status='IN_PROGRESS').count()
            todo_tasks = tasks.filter(status='TODO').count()
            
            overall_completion_rate = (completed_tasks / total_tasks * 100) if total_tasks > 0 else 0
            
            return OrganizationStatistics(
                total_projects=total_projects,
                active_projects=active_projects,
                completed_projects=completed_projects,
                on_hold_projects=on_hold_projects,
                total_tasks=total_tasks,
                completed_tasks=completed_tasks,
                in_progress_tasks=in_progress_tasks,
                todo_tasks=todo_tasks,
                overall_completion_rate=overall_completion_rate
            )
        except Organization.DoesNotExist:
            return None
