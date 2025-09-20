import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser
from .models import Task, Project
from organizations.models import Organization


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
        # Send message to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'task_update',
            'data': event['data']
        }))

    async def task_created(self, event):
        # Send message to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'task_created',
            'data': event['data']
        }))

    async def task_deleted(self, event):
        # Send message to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'task_deleted',
            'data': event['data']
        }))

    async def task_moved(self, event):
        # Send message to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'task_moved',
            'data': event['data']
        }))

    # Project event handlers
    async def project_created(self, event):
        # Send message to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'project_created',
            'data': event['data']
        }))

    async def project_updated(self, event):
        # Send message to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'project_updated',
            'data': event['data']
        }))

    async def project_deleted(self, event):
        # Send message to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'project_deleted',
            'data': event['data']
        }))

    @database_sync_to_async
    def organization_exists(self):
        try:
            Organization.objects.get(slug=self.organization_slug)
            return True
        except Organization.DoesNotExist:
            return False
