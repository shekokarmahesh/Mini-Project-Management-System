import graphene
from graphene_django import DjangoObjectType
from .models import Organization

class OrganizationType(DjangoObjectType):
    class Meta:
        model = Organization
        fields = "__all__"
