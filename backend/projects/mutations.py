import graphene
from graphene_django import DjangoObjectType
from .models import Project
from organizations.models import Organization
from .types import ProjectType

class CreateProject(graphene.Mutation):
    class Arguments:
        organization_id = graphene.ID(required=True)
        name = graphene.String(required=True)
        description = graphene.String()
        status = graphene.String()
        due_date = graphene.Date()

    project = graphene.Field(ProjectType)

    def mutate(self, info, organization_id, name, **kwargs):
        organization = Organization.objects.get(id=organization_id)
        project = Project(
            organization=organization,
            name=name,
            **kwargs
        )
        project.save()
        return CreateProject(project=project)

class UpdateProject(graphene.Mutation):
    class Arguments:
        id = graphene.ID(required=True)
        name = graphene.String()
        description = graphene.String()
        status = graphene.String()
        due_date = graphene.Date()

    project = graphene.Field(ProjectType)

    def mutate(self, info, id, **kwargs):
        project = Project.objects.get(id=id)
        for field, value in kwargs.items():
            if value is not None:
                setattr(project, field, value)
        project.save()
        return UpdateProject(project=project)

class DeleteProject(graphene.Mutation):
    class Arguments:
        id = graphene.ID(required=True)

    success = graphene.Boolean()

    def mutate(self, info, id):
        project = Project.objects.get(id=id)
        project.delete()
        return DeleteProject(success=True)
