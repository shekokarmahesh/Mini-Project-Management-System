import graphene
from graphene_django import DjangoObjectType
from .models import Task, TaskComment
from .types import TaskType, TaskCommentType
from projects.models import Project

class TaskQuery(graphene.ObjectType):
    all_tasks = graphene.List(TaskType, project_id=graphene.ID())
    task = graphene.Field(TaskType, id=graphene.ID())
    tasks_by_project = graphene.List(TaskType, project_id=graphene.ID(required=True))
    tasks_by_status = graphene.List(TaskType, status=graphene.String())
    task_comments = graphene.List(TaskCommentType, task_id=graphene.ID(required=True))

    def resolve_all_tasks(self, info, project_id=None):
        if project_id:
            return Task.objects.filter(project_id=project_id)
        return Task.objects.all()

    def resolve_task(self, info, id):
        return Task.objects.get(id=id)

    def resolve_tasks_by_project(self, info, project_id):
        return Task.objects.filter(project_id=project_id)

    def resolve_tasks_by_status(self, info, status):
        return Task.objects.filter(status=status)

    def resolve_task_comments(self, info, task_id):
        return TaskComment.objects.filter(task_id=task_id)
