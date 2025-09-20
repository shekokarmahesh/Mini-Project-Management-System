import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

// Custom metrics
export const errorRate = new Rate('errors');

// Stress test configuration
export const options = {
  stages: [
    { duration: '1m', target: 10 },  // Ramp up to 10 users
    { duration: '2m', target: 50 },  // Ramp up to 50 users
    { duration: '3m', target: 100 }, // Ramp up to 100 users
    { duration: '5m', target: 100 }, // Stay at 100 users (stress level)
    { duration: '2m', target: 50 },  // Ramp down to 50 users
    { duration: '1m', target: 0 },   // Ramp down to 0 users
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'], // 95% of requests must complete below 2s
    http_req_failed: ['rate<0.2'],      // Error rate must be below 20%
    errors: ['rate<0.2'],              // Custom error rate must be below 20%
  },
};

// Test data
const BASE_URL = 'http://localhost:8000';
const GRAPHQL_ENDPOINT = `${BASE_URL}/graphql/`;

// GraphQL mutations for stress testing
const CREATE_TASK = {
  query: `
    mutation CreateTask($title: String!, $description: String, $projectId: ID!) {
      createTask(title: $title, description: $description, projectId: $projectId) {
        task {
          id
          title
          description
          status
        }
      }
    }
  `,
  variables: {
    title: `Stress Test Task ${__VU}`,
    description: `Task created during stress test by virtual user ${__VU}`,
    projectId: "1"
  }
};

const UPDATE_TASK = {
  query: `
    mutation UpdateTask($id: ID!, $title: String) {
      updateTask(id: $id, title: $title) {
        task {
          id
          title
          description
          status
        }
      }
    }
  `,
  variables: {
    id: "1",
    title: `Updated Task ${__VU} - ${Date.now()}`
  }
};

const ADD_COMMENT = {
  query: `
    mutation AddTaskComment($taskId: ID!, $content: String!, $authorEmail: String!) {
      addTaskComment(taskId: $taskId, content: $content, authorEmail: $authorEmail) {
        comment {
          id
          content
          authorEmail
          createdAt
        }
      }
    }
  `,
  variables: {
    taskId: "1",
    content: `Stress test comment from VU ${__VU}`,
    authorEmail: `user${__VU}@example.com`
  }
};

// Helper function to make GraphQL requests
function graphqlRequest(query, variables = {}) {
  const payload = {
    query: query.query,
    variables: variables
  };

  const params = {
    headers: {
      'Content-Type': 'application/json',
      'X-Organization-Slug': 'acme-corp',
    },
  };

  return http.post(GRAPHQL_ENDPOINT, JSON.stringify(payload), params);
}

// Main test function
export default function () {
  const testCases = [
    () => {
      // Test 1: Create task
      const response = graphqlRequest(CREATE_TASK, CREATE_TASK.variables);
      return check(response, {
        'create task status is 200': (r) => r.status === 200,
        'create task response time < 2000ms': (r) => r.timings.duration < 2000,
        'create task successful': (r) => {
          try {
            const data = JSON.parse(r.body);
            return data.data && data.data.createTask && data.data.createTask.task;
          } catch (e) {
            return false;
          }
        },
      });
    },
    () => {
      // Test 2: Update task
      const response = graphqlRequest(UPDATE_TASK, UPDATE_TASK.variables);
      return check(response, {
        'update task status is 200': (r) => r.status === 200,
        'update task response time < 2000ms': (r) => r.timings.duration < 2000,
        'update task successful': (r) => {
          try {
            const data = JSON.parse(r.body);
            return data.data && data.data.updateTask && data.data.updateTask.task;
          } catch (e) {
            return false;
          }
        },
      });
    },
    () => {
      // Test 3: Add comment
      const response = graphqlRequest(ADD_COMMENT, ADD_COMMENT.variables);
      return check(response, {
        'add comment status is 200': (r) => r.status === 200,
        'add comment response time < 2000ms': (r) => r.timings.duration < 2000,
        'add comment successful': (r) => {
          try {
            const data = JSON.parse(r.body);
            return data.data && data.data.addTaskComment && data.data.addTaskComment.comment;
          } catch (e) {
            return false;
          }
        },
      });
    },
    () => {
      // Test 4: Heavy query with filters
      const heavyQuery = {
        query: `
          query GetTasksWithFilters($search: String, $status: [String]) {
            allTasks(search: $search, status: $status) {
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
                  id
                  name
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
        `,
        variables: {
          search: `stress test ${__VU}`,
          status: ["TODO", "IN_PROGRESS", "DONE"]
        }
      };
      
      const response = graphqlRequest(heavyQuery, heavyQuery.variables);
      return check(response, {
        'heavy query status is 200': (r) => r.status === 200,
        'heavy query response time < 3000ms': (r) => r.timings.duration < 3000,
        'heavy query successful': (r) => {
          try {
            const data = JSON.parse(r.body);
            return data.data && data.data.allTasks;
          } catch (e) {
            return false;
          }
        },
      });
    },
    () => {
      // Test 5: Concurrent API calls
      const promises = [];
      for (let i = 0; i < 5; i++) {
        promises.push(
          http.get(`${BASE_URL}/api/logs/?page=${i + 1}&page_size=10`, {
            headers: {
              'X-Organization-Slug': 'acme-corp',
            },
          })
        );
      }
      
      const responses = Promise.all(promises);
      return check(responses, {
        'concurrent API calls successful': (r) => {
          return r.every(response => response.status === 200);
        },
        'concurrent API calls response time < 1000ms': (r) => {
          return r.every(response => response.timings.duration < 1000);
        },
      });
    }
  ];

  // Randomly select and run test cases
  const randomTest = testCases[Math.floor(Math.random() * testCases.length)];
  const success = randomTest();
  
  errorRate.add(!success);
  
  // Random sleep between 0.5 and 2 seconds
  sleep(Math.random() * 1.5 + 0.5);
}

// Setup function
export function setup() {
  console.log('Starting stress test...');
  
  // Verify services are running
  const healthCheck = http.get(`${BASE_URL}/`);
  if (healthCheck.status !== 200) {
    throw new Error('Services are not running');
  }
  
  console.log('Services are running, starting stress test...');
}

// Teardown function
export function teardown(data) {
  console.log('Stress test completed');
}
