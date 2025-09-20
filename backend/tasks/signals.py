from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from .models import Task, TaskComment
from projects.models import Project
import json


def get_task_data(task):
    """Convert task to dictionary for WebSocket transmission"""
    return {
        'id': str(task.id),
        'title': task.title,
        'description': task.description,
        'status': task.status,
        'assigneeEmail': task.assignee_email,
        'dueDate': task.due_date.isoformat() if task.due_date else None,
        'createdAt': task.created_at.isoformat(),
        'project': {
            'id': str(task.project.id),
            'name': task.project.name,
            'organization': {
                'id': str(task.project.organization.id),
                'slug': task.project.organization.slug,
            }
        },
        'comments': [
            {
                'id': str(comment.id),
                'content': comment.content,
                'authorEmail': comment.author_email,
                'createdAt': comment.created_at.isoformat(),
            }
            for comment in task.comments.all()
        ]
    }


def get_project_data(project):
    """Convert project to dictionary for WebSocket transmission"""
    return {
        'id': str(project.id),
        'name': project.name,
        'description': project.description,
        'status': project.status,
        'dueDate': project.due_date.isoformat() if project.due_date else None,
        'createdAt': project.created_at.isoformat(),
        'organization': {
            'id': str(project.organization.id),
            'slug': project.organization.slug,
        }
    }


@receiver(post_save, sender=Task)
def task_saved(sender, instance, created, **kwargs):
    """Send WebSocket message when a task is created or updated"""
    channel_layer = get_channel_layer()
    organization_slug = instance.project.organization.slug
    room_group_name = f'tasks_{organization_slug}'
    
    task_data = get_task_data(instance)
    
    if created:
        # Task was created
        async_to_sync(channel_layer.group_send)(
            room_group_name,
            {
                'type': 'task_created',
                'data': task_data
            }
        )
    else:
        # Task was updated
        async_to_sync(channel_layer.group_send)(
            room_group_name,
            {
                'type': 'task_update',
                'data': task_data
            }
        )


@receiver(post_delete, sender=Task)
def task_deleted(sender, instance, **kwargs):
    """Send WebSocket message when a task is deleted"""
    channel_layer = get_channel_layer()
    organization_slug = instance.project.organization.slug
    room_group_name = f'tasks_{organization_slug}'
    
    async_to_sync(channel_layer.group_send)(
        room_group_name,
        {
            'type': 'task_deleted',
            'data': {
                'id': str(instance.id),
                'project': {
                    'id': str(instance.project.id),
                    'organization': {
                        'slug': organization_slug,
                    }
                }
            }
        }
    )


@receiver(post_save, sender=TaskComment)
def task_comment_saved(sender, instance, created, **kwargs):
    """Send WebSocket message when a task comment is added"""
    if created:
        channel_layer = get_channel_layer()
        organization_slug = instance.task.project.organization.slug
        room_group_name = f'tasks_{organization_slug}'
        
        # Get updated task data with new comment
        task_data = get_task_data(instance.task)
        
        async_to_sync(channel_layer.group_send)(
            room_group_name,
            {
                'type': 'task_update',
                'data': task_data
            }
        )


# Project signals
@receiver(post_save, sender=Project)
def project_saved(sender, instance, created, **kwargs):
    """Send WebSocket message when a project is created or updated"""
    channel_layer = get_channel_layer()
    organization_slug = instance.organization.slug
    room_group_name = f'tasks_{organization_slug}'
    
    project_data = get_project_data(instance)
    
    if created:
        # Project was created
        async_to_sync(channel_layer.group_send)(
            room_group_name,
            {
                'type': 'project_created',
                'data': project_data
            }
        )
    else:
        # Project was updated
        async_to_sync(channel_layer.group_send)(
            room_group_name,
            {
                'type': 'project_updated',
                'data': project_data
            }
        )


@receiver(post_delete, sender=Project)
def project_deleted(sender, instance, **kwargs):
    """Send WebSocket message when a project is deleted"""
    channel_layer = get_channel_layer()
    organization_slug = instance.organization.slug
    room_group_name = f'tasks_{organization_slug}'
    
    async_to_sync(channel_layer.group_send)(
        room_group_name,
        {
            'type': 'project_deleted',
            'data': {
                'id': str(instance.id),
                'organization': {
                    'slug': organization_slug,
                }
            }
        }
    )
