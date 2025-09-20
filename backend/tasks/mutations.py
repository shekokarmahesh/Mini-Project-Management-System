import graphene
from django.core.exceptions import PermissionDenied
from .models import Task, TaskComment
from projects.models import Project
from .types import TaskType, TaskCommentType
from project_management.middleware import get_organization_from_context, validate_organization_access

class CreateTask(graphene.Mutation):
    class Arguments:
        project_id = graphene.ID(required=True)
        title = graphene.String(required=True)
        description = graphene.String()
        status = graphene.String()
        assigneeEmail = graphene.String()
        dueDate = graphene.DateTime()

    task = graphene.Field(TaskType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(self, info, project_id, title, **kwargs):
        try:
            project = Project.objects.get(id=project_id)
            validate_organization_access(info, project.organization)
            
            # Convert camelCase to snake_case for Django model fields
            task_data = {'project': project, 'title': title}
            for field, value in kwargs.items():
                django_field = field
                if field == 'assigneeEmail':
                    django_field = 'assignee_email'
                elif field == 'dueDate':
                    django_field = 'due_date'
                task_data[django_field] = value
            
            task = Task(**task_data)
            task.save()
            return CreateTask(task=task, success=True, errors=[])
        except Project.DoesNotExist:
            return CreateTask(task=None, success=False, errors=["Project not found"])
        except Exception as e:
            return CreateTask(task=None, success=False, errors=[str(e)])

class UpdateTask(graphene.Mutation):
    class Arguments:
        id = graphene.ID(required=True)
        title = graphene.String()
        description = graphene.String()
        status = graphene.String()
        assigneeEmail = graphene.String()
        dueDate = graphene.DateTime()

    task = graphene.Field(TaskType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(self, info, id, **kwargs):
        try:
            task = Task.objects.get(id=id)
            validate_organization_access(info, task.project.organization)
            
            for field, value in kwargs.items():
                if value is not None:
                    # Convert camelCase to snake_case for Django model fields
                    django_field = field
                    if field == 'assigneeEmail':
                        django_field = 'assignee_email'
                    elif field == 'dueDate':
                        django_field = 'due_date'
                    setattr(task, django_field, value)
            task.save()
            return UpdateTask(task=task, success=True, errors=[])
        except Task.DoesNotExist:
            return UpdateTask(task=None, success=False, errors=["Task not found"])
        except Exception as e:
            return UpdateTask(task=None, success=False, errors=[str(e)])

class DeleteTask(graphene.Mutation):
    class Arguments:
        id = graphene.ID(required=True)

    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(self, info, id):
        try:
            task = Task.objects.get(id=id)
            validate_organization_access(info, task.project.organization)
            task.delete()
            return DeleteTask(success=True, errors=[])
        except Task.DoesNotExist:
            return DeleteTask(success=False, errors=["Task not found"])
        except Exception as e:
            return DeleteTask(success=False, errors=[str(e)])

class AddTaskComment(graphene.Mutation):
    class Arguments:
        task_id = graphene.ID(required=True)
        content = graphene.String(required=True)
        author_email = graphene.String(required=True)

    comment = graphene.Field(TaskCommentType)

    def mutate(self, info, task_id, content, author_email):
        try:
            task = Task.objects.get(id=task_id)
            validate_organization_access(info, task.project.organization)
            
            comment = TaskComment(
                task=task,
                content=content,
                author_email=author_email
            )
            comment.save()
            return AddTaskComment(comment=comment)
        except Task.DoesNotExist:
            raise PermissionDenied("Task not found")
