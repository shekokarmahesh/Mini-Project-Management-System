import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

// Custom metrics
export const errorRate = new Rate('errors');

// Regression test configuration
export const options = {
  stages: [
    { duration: '1m', target: 5 },   // Ramp up to 5 users
    { duration: '3m', target: 5 },   // Stay at 5 users
    { duration: '1m', target: 0 },   // Ramp down to 0 users
  ],
  thresholds: {
    http_req_duration: ['p(95)<300'], // 95% of requests must complete below 300ms
    http_req_failed: ['rate<0.05'],   // Error rate must be below 5%
    errors: ['rate<0.05'],            // Custom error rate must be below 5%
  },
};

// Test data
const BASE_URL = 'http://localhost:8000';
const GRAPHQL_ENDPOINT = `${BASE_URL}/graphql/`;

// Baseline performance expectations
const PERFORMANCE_BASELINES = {
  homepage: 200,           // Homepage should load in < 200ms
  graphql_simple: 300,      // Simple GraphQL queries < 300ms
  graphql_complex: 500,     // Complex GraphQL queries < 500ms
  rest_api: 400,           // REST API calls < 400ms
  websocket: 100,          // WebSocket connection < 100ms
};

// Test queries
const SIMPLE_QUERY = {
  query: `
    query {
      allOrganizations {
        id
        name
        slug
      }
    }
  `
};

const COMPLEX_QUERY = {
  query: `
    query GetComplexData($organizationSlug: String) {
      allOrganizations {
        id
        name
        slug
        contactEmail
        createdAt
      }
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
      allTasks(projectId: "1") {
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
    organizationSlug: "acme-corp"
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
  // Test 1: Homepage performance
  let response = http.get(`${BASE_URL}/`);
  let success = check(response, {
    'homepage status is 200': (r) => r.status === 200,
    'homepage response time < baseline': (r) => r.timings.duration < PERFORMANCE_BASELINES.homepage,
    'homepage loads successfully': (r) => r.body.length > 0,
  });
  errorRate.add(!success);
  sleep(0.5);

  // Test 2: Simple GraphQL query performance
  response = graphqlRequest(SIMPLE_QUERY);
  success = check(response, {
    'simple query status is 200': (r) => r.status === 200,
    'simple query response time < baseline': (r) => r.timings.duration < PERFORMANCE_BASELINES.graphql_simple,
    'simple query successful': (r) => {
      try {
        const data = JSON.parse(r.body);
        return data.data && data.data.allOrganizations;
      } catch (e) {
        return false;
      }
    },
  });
  errorRate.add(!success);
  sleep(0.5);

  // Test 3: Complex GraphQL query performance
  response = graphqlRequest(COMPLEX_QUERY, COMPLEX_QUERY.variables);
  success = check(response, {
    'complex query status is 200': (r) => r.status === 200,
    'complex query response time < baseline': (r) => r.timings.duration < PERFORMANCE_BASELINES.graphql_complex,
    'complex query successful': (r) => {
      try {
        const data = JSON.parse(r.body);
        return data.data && data.data.allOrganizations && data.data.allProjects && data.data.allTasks;
      } catch (e) {
        return false;
      }
    },
  });
  errorRate.add(!success);
  sleep(0.5);

  // Test 4: REST API performance
  response = http.get(`${BASE_URL}/api/logs/?page=1&page_size=10`, {
    headers: {
      'X-Organization-Slug': 'acme-corp',
    },
  });
  success = check(response, {
    'REST API status is 200': (r) => r.status === 200,
    'REST API response time < baseline': (r) => r.timings.duration < PERFORMANCE_BASELINES.rest_api,
    'REST API successful': (r) => {
      try {
        const data = JSON.parse(r.body);
        return data.success && data.logs;
      } catch (e) {
        return false;
      }
    },
  });
  errorRate.add(!success);
  sleep(0.5);

  // Test 5: Database query performance
  const dbQuery = {
    query: `
      query GetTasksWithFilters($search: String, $status: [String], $assigneeEmail: [String]) {
        allTasks(search: $search, status: $status, assigneeEmail: $assigneeEmail) {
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
        }
      }
    `,
    variables: {
      search: "test",
      status: ["TODO", "IN_PROGRESS"],
      assigneeEmail: ["test@example.com"]
    }
  };
  
  response = graphqlRequest(dbQuery, dbQuery.variables);
  success = check(response, {
    'database query status is 200': (r) => r.status === 200,
    'database query response time < 500ms': (r) => r.timings.duration < 500,
    'database query successful': (r) => {
      try {
        const data = JSON.parse(r.body);
        return data.data && data.data.allTasks;
      } catch (e) {
        return false;
      }
    },
  });
  errorRate.add(!success);
  sleep(0.5);

  // Test 6: Memory usage check (simulated)
  const memoryTestQuery = {
    query: `
      query GetLargeDataset {
        allOrganizations {
          id
          name
          slug
          contactEmail
          createdAt
        }
        allProjects {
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
        allTasks {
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
    `
  };
  
  response = graphqlRequest(memoryTestQuery);
  success = check(response, {
    'memory test status is 200': (r) => r.status === 200,
    'memory test response time < 1000ms': (r) => r.timings.duration < 1000,
    'memory test successful': (r) => {
      try {
        const data = JSON.parse(r.body);
        return data.data && data.data.allOrganizations && data.data.allProjects && data.data.allTasks;
      } catch (e) {
        return false;
      }
    },
  });
  errorRate.add(!success);
  sleep(1);
}

// Setup function
export function setup() {
  console.log('Starting regression test...');
  
  // Verify services are running
  const healthCheck = http.get(`${BASE_URL}/`);
  if (healthCheck.status !== 200) {
    throw new Error('Services are not running');
  }
  
  console.log('Services are running, starting regression test...');
  console.log('Performance baselines:', PERFORMANCE_BASELINES);
}

// Teardown function
export function teardown(data) {
  console.log('Regression test completed');
  console.log('Performance regression check completed');
}
