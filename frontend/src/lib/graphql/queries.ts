import { gql } from '@apollo/client';

// Organization queries
export const GET_ORGANIZATIONS = gql`
  query GetOrganizations {
    allOrganizations {
      id
      name
      slug
      createdAt
    }
  }
`;

export const GET_ORGANIZATION_STATS = gql`
  query GetOrganizationStats($organizationId: ID!) {
    organizationStatistics(organizationId: $organizationId) {
      totalProjects
      totalTasks
      completedTasks
      activeProjects
      overallCompletionRate
    }
  }
`;

// Project queries
export const GET_PROJECTS = gql`
  query GetProjects($organizationSlug: String) {
    allProjects(organizationSlug: $organizationSlug) {
      id
      name
      description
      status
      dueDate
      createdAt
      organization {
        id
        name
        slug
      }
    }
  }
`;

export const GET_PROJECT_DETAILS = gql`
  query GetProjectDetails($id: ID!) {
    project(id: $id) {
      id
      name
      description
      status
      dueDate
      createdAt
      organization {
        id
        name
        slug
      }
    }
  }
`;

// Task queries
export const GET_TASKS = gql`
  query GetTasks(
    $projectId: ID
    $search: String
    $status: [String]
    $assigneeEmail: [String]
    $priority: [String]
    $dueDateFrom: DateTime
    $dueDateTo: DateTime
    $createdDateFrom: DateTime
    $createdDateTo: DateTime
    $tags: [String]
  ) {
    allTasks(
      projectId: $projectId
      search: $search
      status: $status
      assigneeEmail: $assigneeEmail
      priority: $priority
      dueDateFrom: $dueDateFrom
      dueDateTo: $dueDateTo
      createdDateFrom: $createdDateFrom
      createdDateTo: $createdDateTo
      tags: $tags
    ) {
      id
      title
      description
      status
      assigneeEmail
      dueDate
      createdAt
      project {
        id
        name
        organization {
          slug
        }
      }
      comments {
        id
        content
        authorEmail
        createdAt
      }
    }
  }
`;

export const GET_TASK_DETAILS = gql`
  query GetTaskDetails($id: ID!) {
    task(id: $id) {
      id
      title
      description
      status
      assigneeEmail
      dueDate
      createdAt
      project {
        id
        name
        organization {
          slug
        }
      }
      comments {
        id
        content
        authorEmail
        createdAt
      }
    }
  }
`;

// Project mutations
export const CREATE_PROJECT = gql`
  mutation CreateProject(
    $organizationId: ID!
    $name: String!
    $description: String
    $status: String
    $dueDate: Date
  ) {
    createProject(
      organizationId: $organizationId
      name: $name
      description: $description
      status: $status
      dueDate: $dueDate
    ) {
      project {
        id
        name
        description
        status
        dueDate
        createdAt
        organization {
          id
          name
          slug
        }
      }
      success
      errors
    }
  }
`;

export const UPDATE_PROJECT = gql`
  mutation UpdateProject(
    $id: ID!
    $name: String
    $description: String
    $status: String
    $dueDate: Date
  ) {
    updateProject(
      id: $id
      name: $name
      description: $description
      status: $status
      dueDate: $dueDate
    ) {
      project {
        id
        name
        description
        status
        dueDate
        createdAt
      }
      success
      errors
    }
  }
`;

export const DELETE_PROJECT = gql`
  mutation DeleteProject($id: ID!) {
    deleteProject(id: $id) {
      success
      errors
    }
  }
`;

// Task mutations
export const CREATE_TASK = gql`
  mutation CreateTask(
    $projectId: ID!
    $title: String!
    $description: String
    $status: String
    $assigneeEmail: String
    $dueDate: DateTime
  ) {
    createTask(
      projectId: $projectId
      title: $title
      description: $description
      status: $status
      assigneeEmail: $assigneeEmail
      dueDate: $dueDate
    ) {
      task {
        id
        title
        description
        status
        assigneeEmail
        dueDate
        createdAt
        project {
          id
          name
        }
      }
      success
      errors
    }
  }
`;

export const UPDATE_TASK = gql`
  mutation UpdateTask(
    $id: ID!
    $title: String
    $description: String
    $status: String
    $assigneeEmail: String
    $dueDate: DateTime
  ) {
    updateTask(
      id: $id
      title: $title
      description: $description
      status: $status
      assigneeEmail: $assigneeEmail
      dueDate: $dueDate
    ) {
      task {
        id
        title
        description
        status
        assigneeEmail
        dueDate
        createdAt
        project {
          id
          name
        }
      }
      success
      errors
    }
  }
`;

export const DELETE_TASK = gql`
  mutation DeleteTask($id: ID!) {
    deleteTask(id: $id) {
      success
      errors
    }
  }
`;

// Task comment mutations
export const ADD_TASK_COMMENT = gql`
  mutation AddTaskComment($taskId: ID!, $content: String!, $authorEmail: String!) {
    addTaskComment(taskId: $taskId, content: $content, authorEmail: $authorEmail) {
      comment {
        id
        content
        authorEmail
        createdAt
        task {
          id
        }
      }
    }
  }
`;

// Organization mutations
export const CREATE_ORGANIZATION = gql`
  mutation CreateOrganization($name: String!, $contactEmail: String!, $slug: String) {
    createOrganization(name: $name, contactEmail: $contactEmail, slug: $slug) {
      organization {
        id
        name
        slug
        createdAt
      }
    }
  }
`;
