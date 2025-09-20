import os
import json
import logging
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.views import View
from django.core.paginator import Paginator
from django.db import connection
from datetime import datetime, timedelta
import re

logger = logging.getLogger(__name__)

class LogsAPIView(View):
    def get(self, request):
        """Fetch performance logs from log files"""
        try:
            # Get query parameters
            page = int(request.GET.get('page', 1))
            page_size = int(request.GET.get('page_size', 50))
            level_filter = request.GET.get('level', 'all')
            module_filter = request.GET.get('module', 'all')
            search_term = request.GET.get('search', '')
            
            # Read logs from file
            logs = self.read_logs_from_file()
            
            # Apply filters
            filtered_logs = self.filter_logs(logs, level_filter, module_filter, search_term)
            
            # Paginate results
            paginator = Paginator(filtered_logs, page_size)
            page_obj = paginator.get_page(page)
            
            return JsonResponse({
                'success': True,
                'logs': page_obj.object_list,
                'pagination': {
                    'current_page': page_obj.number,
                    'total_pages': paginator.num_pages,
                    'total_count': paginator.count,
                    'has_next': page_obj.has_next(),
                    'has_previous': page_obj.has_previous(),
                }
            })
            
        except Exception as e:
            logger.error(f"Error fetching logs: {str(e)}")
            return JsonResponse({
                'success': False,
                'error': str(e)
            }, status=500)
    
    def read_logs_from_file(self):
        """Read logs from the performance log file"""
        logs = []
        log_file_path = 'logs/performance.log'
        
        if not os.path.exists(log_file_path):
            return logs
            
        try:
            with open(log_file_path, 'r', encoding='utf-8') as f:
                lines = f.readlines()
                
            # Parse JSON log entries
            for line in lines:
                line = line.strip()
                if line:
                    try:
                        log_entry = json.loads(line)
                        logs.append(self.parse_log_entry(log_entry))
                    except json.JSONDecodeError:
                        # Handle non-JSON log entries
                        logs.append(self.parse_text_log_entry(line))
                        
        except Exception as e:
            logger.error(f"Error reading log file: {str(e)}")
            
        return logs
    
    def parse_log_entry(self, log_entry):
        """Parse a JSON log entry"""
        return {
            'id': f"{log_entry.get('time', '')}_{hash(log_entry.get('message', ''))}",
            'timestamp': log_entry.get('time', ''),
            'level': log_entry.get('level', 'INFO'),
            'module': log_entry.get('module', 'unknown'),
            'message': log_entry.get('message', ''),
            'duration_ms': self.extract_duration(log_entry.get('message', '')),
            'db_query_count': self.extract_db_queries(log_entry.get('message', '')),
            'status_code': self.extract_status_code(log_entry.get('message', '')),
            'method': self.extract_method(log_entry.get('message', '')),
            'path': self.extract_path(log_entry.get('message', '')),
            'organization_slug': self.extract_organization(log_entry.get('message', '')),
            'ip_address': self.extract_ip_address(log_entry.get('message', '')),
            'user_agent': self.extract_user_agent(log_entry.get('message', ''))
        }
    
    def parse_text_log_entry(self, line):
        """Parse a text log entry"""
        # Extract timestamp
        timestamp_match = re.search(r'(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2},\d+)', line)
        timestamp = timestamp_match.group(1) if timestamp_match else ''
        
        # Extract level
        level_match = re.search(r'(INFO|WARNING|ERROR|DEBUG)', line)
        level = level_match.group(1) if level_match else 'INFO'
        
        # Extract module
        module_match = re.search(r'(\w+) \d+ \d+', line)
        module = module_match.group(1) if module_match else 'unknown'
        
        return {
            'id': f"{timestamp}_{hash(line)}",
            'timestamp': timestamp,
            'level': level,
            'module': module,
            'message': line,
            'duration_ms': self.extract_duration(line),
            'db_query_count': self.extract_db_queries(line),
            'status_code': self.extract_status_code(line),
            'method': self.extract_method(line),
            'path': self.extract_path(line),
            'organization_slug': self.extract_organization(line),
            'ip_address': self.extract_ip_address(line),
            'user_agent': self.extract_user_agent(line)
        }
    
    def extract_duration(self, message):
        """Extract duration from log message"""
        duration_match = re.search(r'"duration_ms":\s*([\d.]+)', message)
        return float(duration_match.group(1)) if duration_match else None
    
    def extract_db_queries(self, message):
        """Extract database query count from log message"""
        queries_match = re.search(r'"db_query_count":\s*(\d+)', message)
        return int(queries_match.group(1)) if queries_match else None
    
    def extract_status_code(self, message):
        """Extract status code from log message"""
        status_match = re.search(r'"status_code":\s*(\d+)', message)
        return int(status_match.group(1)) if status_match else None
    
    def extract_method(self, message):
        """Extract HTTP method from log message"""
        method_match = re.search(r'"method":\s*"([^"]+)"', message)
        return method_match.group(1) if method_match else None
    
    def extract_path(self, message):
        """Extract path from log message"""
        path_match = re.search(r'"path":\s*"([^"]+)"', message)
        return path_match.group(1) if path_match else None
    
    def extract_organization(self, message):
        """Extract organization slug from log message"""
        org_match = re.search(r'"organization_slug":\s*"([^"]+)"', message)
        return org_match.group(1) if org_match else None
    
    def extract_ip_address(self, message):
        """Extract IP address from log message"""
        ip_match = re.search(r'"ip_address":\s*"([^"]+)"', message)
        return ip_match.group(1) if ip_match else None
    
    def extract_user_agent(self, message):
        """Extract user agent from log message"""
        ua_match = re.search(r'"user_agent":\s*"([^"]+)"', message)
        return ua_match.group(1) if ua_match else None
    
    def filter_logs(self, logs, level_filter, module_filter, search_term):
        """Apply filters to logs"""
        filtered = logs
        
        if level_filter != 'all':
            filtered = [log for log in filtered if log['level'] == level_filter]
        
        if module_filter != 'all':
            filtered = [log for log in filtered if log['module'] == module_filter]
        
        if search_term:
            search_lower = search_term.lower()
            filtered = [log for log in filtered if 
                       search_lower in log['message'].lower() or
                       search_lower in log['module'].lower() or
                       (log['path'] and search_lower in log['path'].lower())]
        
        # Sort by timestamp (newest first)
        filtered.sort(key=lambda x: x['timestamp'], reverse=True)
        
        return filtered

# URL patterns would be added to urls.py
# path('api/logs/', LogsAPIView.as_view(), name='logs_api'),
