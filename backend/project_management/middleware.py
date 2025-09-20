from django.utils.deprecation import MiddlewareMixin
from organizations.models import Organization
from django.core.exceptions import PermissionDenied


class OrganizationMiddleware(MiddlewareMixin):
    """
    Django middleware to extract organization context from request headers
    and add it to the request for all GraphQL resolvers.
    """
    
    def process_request(self, request):
        # Extract organization slug from headers
        organization_slug = request.META.get('HTTP_X_ORGANIZATION_SLUG')
        
        # Add organization context to request
        if organization_slug:
            try:
                organization = Organization.objects.get(slug=organization_slug)
                request.organization = organization
                request.organization_slug = organization_slug
            except Organization.DoesNotExist:
                # For development, we'll allow this and default to first org
                # In production, you might want to raise PermissionDenied here
                try:
                    organization = Organization.objects.first()
                    if organization:
                        request.organization = organization
                        request.organization_slug = organization.slug
                except Organization.DoesNotExist:
                    pass
        else:
            # Default to first organization if no header provided (for development)
            try:
                organization = Organization.objects.first()
                if organization:
                    request.organization = organization
                    request.organization_slug = organization.slug
            except Organization.DoesNotExist:
                pass


def get_organization_from_context(info):
    """
    Helper function to get organization from GraphQL context (Django request)
    """
    request = info.context
    if not hasattr(request, 'organization') or not request.organization:
        raise PermissionDenied("Organization context not found")
    return request.organization


def validate_organization_access(info, target_organization):
    """
    Helper function to validate that the current organization context
    matches the target organization
    """
    current_org = get_organization_from_context(info)
    if current_org.id != target_organization.id:
        raise PermissionDenied(f"Access denied: Organization mismatch")
    return True
