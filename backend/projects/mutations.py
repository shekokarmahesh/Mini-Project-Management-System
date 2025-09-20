import graphene
from graphene_django import DjangoObjectType
from django.core.exceptions import PermissionDenied
from .models import Project
from organizations.models import Organization
from .types import ProjectType
from project_management.middleware import get_organization_from_context, validate_organization_access

class CreateProject(graphene.Mutation):
    class Arguments:
        organization_id = graphene.ID(required=True)
        name = graphene.String(required=True)
        description = graphene.String()
        status = graphene.String()
        dueDate = graphene.Date()

    project = graphene.Field(ProjectType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(self, info, organization_id, name, **kwargs):
        current_organization = get_organization_from_context(info)
        
        # Validate that the requested organization matches current context
        if str(current_organization.id) != str(organization_id):
            raise PermissionDenied("Access denied: Organization mismatch")
        
        try:
            organization = Organization.objects.get(id=organization_id)
            # Convert camelCase to snake_case for Django model fields
            project_data = {'organization': organization, 'name': name}
            for field, value in kwargs.items():
                django_field = field
                if field == 'dueDate':
                    django_field = 'due_date'
                project_data[django_field] = value
            
            project = Project(**project_data)
            project.save()
            return CreateProject(project=project, success=True, errors=[])
        except Organization.DoesNotExist:
            return CreateProject(project=None, success=False, errors=["Organization not found"])
        except Exception as e:
            return CreateProject(project=None, success=False, errors=[str(e)])

class UpdateProject(graphene.Mutation):
    class Arguments:
        id = graphene.ID(required=True)
        name = graphene.String()
        description = graphene.String()
        status = graphene.String()
        dueDate = graphene.Date()

    project = graphene.Field(ProjectType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(self, info, id, **kwargs):
        try:
            project = Project.objects.get(id=id)
            validate_organization_access(info, project.organization)
            
            for field, value in kwargs.items():
                if value is not None:
                    # Convert camelCase to snake_case for Django model fields
                    django_field = field
                    if field == 'dueDate':
                        django_field = 'due_date'
                    setattr(project, django_field, value)
            project.save()
            return UpdateProject(project=project, success=True, errors=[])
        except Project.DoesNotExist:
            return UpdateProject(project=None, success=False, errors=["Project not found"])
        except Exception as e:
            return UpdateProject(project=None, success=False, errors=[str(e)])

class DeleteProject(graphene.Mutation):
    class Arguments:
        id = graphene.ID(required=True)

    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(self, info, id):
        try:
            project = Project.objects.get(id=id)
            validate_organization_access(info, project.organization)
            project.delete()
            return DeleteProject(success=True, errors=[])
        except Project.DoesNotExist:
            return DeleteProject(success=False, errors=["Project not found"])
        except Exception as e:
            return DeleteProject(success=False, errors=[str(e)])
