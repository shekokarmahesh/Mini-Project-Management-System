import graphene
from graphene_django import DjangoObjectType
from .models import Organization
from .types import OrganizationType

class CreateOrganization(graphene.Mutation):
    class Arguments:
        name = graphene.String(required=True)
        contact_email = graphene.String(required=True)

    organization = graphene.Field(OrganizationType)

    def mutate(self, info, name, contact_email):
        from django.utils.text import slugify
        organization = Organization(
            name=name,
            slug=slugify(name),
            contact_email=contact_email
        )
        organization.save()
        return CreateOrganization(organization=organization)

class UpdateOrganization(graphene.Mutation):
    class Arguments:
        id = graphene.ID(required=True)
        name = graphene.String()
        contact_email = graphene.String()

    organization = graphene.Field(OrganizationType)

    def mutate(self, info, id, **kwargs):
        organization = Organization.objects.get(id=id)
        for field, value in kwargs.items():
            if value is not None:
                setattr(organization, field, value)
        organization.save()
        return UpdateOrganization(organization=organization)
