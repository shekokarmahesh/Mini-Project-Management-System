import time
import logging
import json
from django.utils.deprecation import MiddlewareMixin
from django.conf import settings
from django.db import connection
from django.db.backends.utils import CursorWrapper
from django.core.exceptions import PermissionDenied
from organizations.models import Organization
import threading

logger = logging.getLogger(__name__)

# Thread-local storage for request data
_thread_locals = threading.local()

class PerformanceMonitoringMiddleware(MiddlewareMixin):
    """
    Middleware to monitor request performance, database queries, and response times
    """
    
    def process_request(self, request):
        # Store request start time
        request._start_time = time.time()
        
        # Initialize thread-local data
        _thread_locals.request = request
        _thread_locals.db_queries = []
        _thread_locals.db_query_count = 0
        _thread_locals.db_query_time = 0
        
        # Log request start
        logger.info(f"Request started: {request.method} {request.path}")
        
        return None
    
    def process_response(self, request, response):
        # Calculate request duration
        duration = time.time() - getattr(request, '_start_time', time.time())
        
        # Get database query information
        db_queries = getattr(_thread_locals, 'db_queries', [])
        db_query_count = getattr(_thread_locals, 'db_query_count', 0)
        db_query_time = getattr(_thread_locals, 'db_query_time', 0)
        
        # Prepare performance data
        performance_data = {
            'method': request.method,
            'path': request.path,
            'status_code': response.status_code,
            'duration_ms': round(duration * 1000, 2),
            'db_query_count': db_query_count,
            'db_query_time_ms': round(db_query_time * 1000, 2),
            'user_agent': request.META.get('HTTP_USER_AGENT', ''),
            'ip_address': request.META.get('REMOTE_ADDR', ''),
            'organization_slug': request.META.get('HTTP_X_ORGANIZATION_SLUG', ''),
        }
        
        # Log performance data
        if duration > 1.0:  # Log slow requests (>1 second)
            logger.warning(f"Slow request detected: {json.dumps(performance_data)}")
        else:
            logger.info(f"Request completed: {json.dumps(performance_data)}")
        
        # Add performance headers to response
        response['X-Response-Time'] = f"{duration:.3f}s"
        response['X-DB-Queries'] = str(db_query_count)
        response['X-DB-Time'] = f"{db_query_time:.3f}s"
        
        return response


class DatabaseQueryMonitoringMiddleware(MiddlewareMixin):
    """
    Middleware to monitor database query performance
    """
    
    def process_request(self, request):
        # Reset query tracking
        connection.queries_log.clear()
        return None
    
    def process_response(self, request, response):
        # Get query information
        queries = connection.queries
        
        if queries:
            query_count = len(queries)
            total_time = sum(float(query['time']) for query in queries)
            
            # Store in thread locals for performance middleware
            _thread_locals.db_queries = queries
            _thread_locals.db_query_count = query_count
            _thread_locals.db_query_time = total_time
            
            # Log slow queries
            slow_queries = [q for q in queries if float(q['time']) > 0.1]  # >100ms
            if slow_queries:
                logger.warning(f"Slow queries detected ({len(slow_queries)}/{query_count}):")
                for query in slow_queries:
                    logger.warning(f"  Query: {query['sql'][:100]}... Time: {query['time']}s")
        
        return response


def get_request_data():
    """Get current request data from thread locals"""
    return getattr(_thread_locals, 'request', None)


def log_performance_metric(metric_name, value, unit='ms', extra_data=None):
    """Log a custom performance metric"""
    request = get_request_data()
    if request:
        logger.info(f"Performance metric: {metric_name}={value}{unit}, Path: {request.path}, Extra: {extra_data}")
    else:
        logger.info(f"Performance metric: {metric_name}={value}{unit}, Extra: {extra_data}")


def performance_monitor(func):
    """Decorator to monitor function performance"""
    def wrapper(*args, **kwargs):
        start_time = time.time()
        try:
            result = func(*args, **kwargs)
            duration = time.time() - start_time
            log_performance_metric(f"{func.__name__}_duration", duration * 1000)
            return result
        except Exception as e:
            duration = time.time() - start_time
            log_performance_metric(f"{func.__name__}_error_duration", duration * 1000, extra_data={'error': str(e)})
            raise
    return wrapper


# Organization context functions
def get_organization_from_context(info):
    """Get organization from GraphQL context"""
    request = info.context
    organization_slug = request.META.get('HTTP_X_ORGANIZATION_SLUG')
    
    if not organization_slug:
        raise PermissionDenied("Organization slug is required")
    
    try:
        organization = Organization.objects.get(slug=organization_slug)
        return organization
    except Organization.DoesNotExist:
        raise PermissionDenied(f"Organization '{organization_slug}' does not exist")


def validate_organization_access(info, organization):
    """Validate that the current context has access to the organization"""
    current_org = get_organization_from_context(info)
    
    if current_org.id != organization.id:
        raise PermissionDenied(f"Access denied to organization '{organization.slug}'")
    
    return True


class OrganizationMiddleware(MiddlewareMixin):
    """
    Middleware to handle organization context for multi-tenancy
    """
    
    def process_request(self, request):
        # Extract organization slug from header
        organization_slug = request.META.get('HTTP_X_ORGANIZATION_SLUG')
        
        if organization_slug:
            try:
                organization = Organization.objects.get(slug=organization_slug)
                request.organization = organization
            except Organization.DoesNotExist:
                request.organization = None
        else:
            request.organization = None
        
        return None