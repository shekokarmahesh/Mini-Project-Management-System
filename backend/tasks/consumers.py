import json
import time
import logging
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser
from .models import Task, Project
from organizations.models import Organization
from project_management.middleware import log_performance_metric

logger = logging.getLogger(__name__)


class TaskConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.organization_slug = self.scope['url_route']['kwargs']['organization_slug']
        self.room_group_name = f'tasks_{self.organization_slug}'
        
        # Verify organization exists
        if not await self.organization_exists():
            await self.close()
            return
            
        # Join room group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        
        await self.accept()

    async def disconnect(self, close_code):
        # Leave room group
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

    async def receive(self, text_data):
        text_data_json = json.loads(text_data)
        message_type = text_data_json.get('type')
        
        if message_type == 'ping':
            await self.send(text_data=json.dumps({
                'type': 'pong'
            }))

    # Receive message from room group
    async def task_update(self, event):
        start_time = time.time()
        # Send message to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'task_update',
            'data': event['data']
        }))
        # Log WebSocket performance
        duration = time.time() - start_time
        logger.info(f"WebSocket task_update sent in {duration*1000:.2f}ms to {self.organization_slug}")

    async def task_created(self, event):
        start_time = time.time()
        # Send message to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'task_created',
            'data': event['data']
        }))
        # Log WebSocket performance
        duration = time.time() - start_time
        logger.info(f"WebSocket task_created sent in {duration*1000:.2f}ms to {self.organization_slug}")

    async def task_deleted(self, event):
        start_time = time.time()
        # Send message to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'task_deleted',
            'data': event['data']
        }))
        # Log WebSocket performance
        duration = time.time() - start_time
        logger.info(f"WebSocket task_deleted sent in {duration*1000:.2f}ms to {self.organization_slug}")

    async def task_moved(self, event):
        start_time = time.time()
        # Send message to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'task_moved',
            'data': event['data']
        }))
        # Log WebSocket performance
        duration = time.time() - start_time
        logger.info(f"WebSocket task_moved sent in {duration*1000:.2f}ms to {self.organization_slug}")

    # Project event handlers
    async def project_created(self, event):
        start_time = time.time()
        # Send message to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'project_created',
            'data': event['data']
        }))
        # Log WebSocket performance
        duration = time.time() - start_time
        logger.info(f"WebSocket project_created sent in {duration*1000:.2f}ms to {self.organization_slug}")

    async def project_updated(self, event):
        start_time = time.time()
        # Send message to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'project_updated',
            'data': event['data']
        }))
        # Log WebSocket performance
        duration = time.time() - start_time
        logger.info(f"WebSocket project_updated sent in {duration*1000:.2f}ms to {self.organization_slug}")

    async def project_deleted(self, event):
        start_time = time.time()
        # Send message to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'project_deleted',
            'data': event['data']
        }))
        # Log WebSocket performance
        duration = time.time() - start_time
        logger.info(f"WebSocket project_deleted sent in {duration*1000:.2f}ms to {self.organization_slug}")

    @database_sync_to_async
    def organization_exists(self):
        try:
            Organization.objects.get(slug=self.organization_slug)
            return True
        except Organization.DoesNotExist:
            return False
