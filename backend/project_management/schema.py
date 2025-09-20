import graphene
from graphene_django import DjangoObjectType
from organizations.models import Organization
from projects.models import Project
from tasks.models import Task, TaskComment

class OrganizationType(DjangoObjectType):
    class Meta:
        model = Organization
        fields = "__all__"

class ProjectType(DjangoObjectType):
    class Meta:
        model = Project
        fields = "__all__"

class TaskType(DjangoObjectType):
    class Meta:
        model = Task
        fields = "__all__"

class TaskCommentType(DjangoObjectType):
    class Meta:
        model = TaskComment
        fields = "__all__"

class Query(graphene.ObjectType):
    all_organizations = graphene.List(OrganizationType)
    all_projects = graphene.List(ProjectType)
    all_tasks = graphene.List(TaskType)
    
    def resolve_all_organizations(self, info):
        return Organization.objects.all()
    
    def resolve_all_projects(self, info):
        return Project.objects.all()
    
    def resolve_all_tasks(self, info):
        return Task.objects.all()

schema = graphene.Schema(query=Query)
