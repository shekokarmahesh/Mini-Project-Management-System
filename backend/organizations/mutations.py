import graphene
from graphene_django import DjangoObjectType
from .models import Organization
from .types import OrganizationType

class CreateOrganization(graphene.Mutation):
    class Arguments:
        name = graphene.String(required=True)
        contact_email = graphene.String(required=True)
        slug = graphene.String(required=False)

    organization = graphene.Field(OrganizationType)

    def mutate(self, info, name, contact_email, slug=None):
        from django.utils.text import slugify
        from django.core.exceptions import ValidationError
        
        # Use provided slug or generate from name
        if slug:
            # Validate that slug is unique
            if Organization.objects.filter(slug=slug).exists():
                raise ValidationError(f"Organization with slug '{slug}' already exists")
            organization_slug = slug
        else:
            organization_slug = slugify(name)
            # Ensure generated slug is unique
            counter = 1
            original_slug = organization_slug
            while Organization.objects.filter(slug=organization_slug).exists():
                organization_slug = f"{original_slug}-{counter}"
                counter += 1
        
        organization = Organization(
            name=name,
            slug=organization_slug,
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
