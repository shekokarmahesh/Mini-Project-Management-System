from organizations.models import Organization
from projects.models import Project
from tasks.models import Task

class OrganizationContext:
    def __init__(self, organization_slug=None, organization_id=None):
        if organization_slug:
            self.organization = Organization.objects.get(slug=organization_slug)
        elif organization_id:
            self.organization = Organization.objects.get(id=organization_id)
        else:
            self.organization = None

    def get_projects(self):
        if self.organization:
            return self.organization.project_set.all()
        return Project.objects.none()

    def get_tasks(self):
        if self.organization:
            return Task.objects.filter(project__organization=self.organization)
        return Task.objects.none()

    def get_project_statistics(self, project_id):
        if not self.organization:
            return None
            
        try:
            project = Project.objects.get(id=project_id, organization=self.organization)
            total = project.task_set.count()
            completed = project.task_set.filter(status='DONE').count()
            in_progress = project.task_set.filter(status='IN_PROGRESS').count()
            todo = project.task_set.filter(status='TODO').count()
            
            completion_rate = (completed / total * 100) if total > 0 else 0
            
            return {
                'total_tasks': total,
                'completed_tasks': completed,
                'in_progress_tasks': in_progress,
                'todo_tasks': todo,
                'completion_rate': completion_rate
            }
        except Project.DoesNotExist:
            return None
