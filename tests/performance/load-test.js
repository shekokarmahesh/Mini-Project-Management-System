import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

// Custom metrics
export const errorRate = new Rate('errors');

// Test configuration
export const options = {
  stages: [
    { duration: '2m', target: 10 }, // Ramp up to 10 users
    { duration: '5m', target: 10 }, // Stay at 10 users
    { duration: '2m', target: 20 }, // Ramp up to 20 users
    { duration: '5m', target: 20 }, // Stay at 20 users
    { duration: '2m', target: 0 },  // Ramp down to 0 users
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests must complete below 500ms
    http_req_failed: ['rate<0.1'],     // Error rate must be below 10%
    errors: ['rate<0.1'],             // Custom error rate must be below 10%
  },
};

// Test data
const BASE_URL = 'http://localhost:8000';
const GRAPHQL_ENDPOINT = `${BASE_URL}/graphql/`;
const LOGS_ENDPOINT = `${BASE_URL}/api/logs/`;

// GraphQL queries
const GET_ORGANIZATIONS = {
  query: `
    query {
      allOrganizations {
        id
        name
        slug
        contactEmail
      }
    }
  `
};

const GET_PROJECTS = {
  query: `
    query GetProjects($organizationSlug: String) {
      allProjects(organizationSlug: $organizationSlug) {
        id
        name
        description
        status
        organization {
          id
          name
          slug
        }
      }
    }
  `,
  variables: {
    organizationSlug: "acme-corp"
  }
};

const GET_TASKS = {
  query: `
    query GetTasks($projectId: ID) {
      allTasks(projectId: $projectId) {
        id
        title
        description
        status
        assigneeEmail
        project {
          id
          name
        }
      }
    }
  `,
  variables: {
    projectId: "1"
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
  // Test 1: Get organizations
  let response = graphqlRequest(GET_ORGANIZATIONS);
  let success = check(response, {
    'organizations query status is 200': (r) => r.status === 200,
    'organizations query response time < 500ms': (r) => r.timings.duration < 500,
    'organizations query has data': (r) => {
      try {
        const data = JSON.parse(r.body);
        return data.data && data.data.allOrganizations;
      } catch (e) {
        return false;
      }
    },
  });
  errorRate.add(!success);
  sleep(1);

  // Test 2: Get projects
  response = graphqlRequest(GET_PROJECTS, GET_PROJECTS.variables);
  success = check(response, {
    'projects query status is 200': (r) => r.status === 200,
    'projects query response time < 500ms': (r) => r.timings.duration < 500,
    'projects query has data': (r) => {
      try {
        const data = JSON.parse(r.body);
        return data.data && data.data.allProjects;
      } catch (e) {
        return false;
      }
    },
  });
  errorRate.add(!success);
  sleep(1);

  // Test 3: Get tasks
  response = graphqlRequest(GET_TASKS, GET_TASKS.variables);
  success = check(response, {
    'tasks query status is 200': (r) => r.status === 200,
    'tasks query response time < 500ms': (r) => r.timings.duration < 500,
    'tasks query has data': (r) => {
      try {
        const data = JSON.parse(r.body);
        return data.data && data.data.allTasks;
      } catch (e) {
        return false;
      }
    },
  });
  errorRate.add(!success);
  sleep(1);

  // Test 4: REST API - Get logs
  response = http.get(LOGS_ENDPOINT, {
    headers: {
      'X-Organization-Slug': 'acme-corp',
    },
  });
  success = check(response, {
    'logs API status is 200': (r) => r.status === 200,
    'logs API response time < 1000ms': (r) => r.timings.duration < 1000,
    'logs API has data': (r) => {
      try {
        const data = JSON.parse(r.body);
        return data.success && data.logs;
      } catch (e) {
        return false;
      }
    },
  });
  errorRate.add(!success);
  sleep(1);

  // Test 5: Health check
  response = http.get(`${BASE_URL}/`);
  success = check(response, {
    'health check status is 200': (r) => r.status === 200,
    'health check response time < 200ms': (r) => r.timings.duration < 200,
  });
  errorRate.add(!success);
  sleep(1);
}

// Setup function (runs once at the beginning)
export function setup() {
  console.log('Starting load test...');
  
  // Verify services are running
  const healthCheck = http.get(`${BASE_URL}/`);
  if (healthCheck.status !== 200) {
    throw new Error('Services are not running');
  }
  
  console.log('Services are running, starting load test...');
}

// Teardown function (runs once at the end)
export function teardown(data) {
  console.log('Load test completed');
}
