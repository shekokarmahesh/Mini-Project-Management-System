import { useQuery } from '@apollo/client';
import { GET_ORGANIZATIONS } from '@/lib/graphql/queries';

export function GraphQLTest() {
  const { data, loading, error } = useQuery(GET_ORGANIZATIONS);

  if (loading) return <div>Loading GraphQL test...</div>;
  if (error) return <div>GraphQL Error: {error.message}</div>;

  return (
    <div className="p-4 border rounded">
      <h3 className="font-bold">GraphQL Connection Test</h3>
      <p>Organizations found: {data?.allOrganizations?.length || 0}</p>
      <pre className="text-xs mt-2 bg-gray-100 p-2 rounded">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
}
