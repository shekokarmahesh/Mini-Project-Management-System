import graphene
from organizations.queries import OrganizationQuery
from organizations.mutations import CreateOrganization, UpdateOrganization
from projects.queries import ProjectQuery  
from projects.mutations import CreateProject, UpdateProject, DeleteProject
from tasks.queries import TaskQuery
from tasks.mutations import CreateTask, UpdateTask, DeleteTask, AddTaskComment
from .middleware import OrganizationMiddleware

class Query(OrganizationQuery, ProjectQuery, TaskQuery, graphene.ObjectType):
    pass

class Mutation(graphene.ObjectType):
    # Organization mutations
    create_organization = CreateOrganization.Field()
    update_organization = UpdateOrganization.Field()
    
    # Project mutations
    create_project = CreateProject.Field()
    update_project = UpdateProject.Field()
    delete_project = DeleteProject.Field()
    
    # Task mutations
    create_task = CreateTask.Field()
    update_task = UpdateTask.Field()
    delete_task = DeleteTask.Field()
    add_task_comment = AddTaskComment.Field()

schema = graphene.Schema(query=Query, mutation=Mutation)
