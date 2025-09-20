import graphene
from graphene_django import DjangoObjectType
from .models import Organization
from .types import OrganizationType

class OrganizationQuery(graphene.ObjectType):
    all_organizations = graphene.List(OrganizationType)
    organization = graphene.Field(OrganizationType, id=graphene.ID())
    organization_by_slug = graphene.Field(OrganizationType, slug=graphene.String())

    def resolve_all_organizations(self, info):
        return Organization.objects.all()

    def resolve_organization(self, info, id):
        return Organization.objects.get(id=id)

    def resolve_organization_by_slug(self, info, slug):
        return Organization.objects.get(slug=slug)
