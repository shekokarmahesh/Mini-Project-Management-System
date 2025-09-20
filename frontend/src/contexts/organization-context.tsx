import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useQuery, useApolloClient } from '@apollo/client';
import { GET_ORGANIZATIONS } from '@/lib/graphql/queries';
import { clearApolloCache } from '@/lib/apollo-client';

interface Organization {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
}

interface OrganizationContextType {
  currentOrg: Organization | null;
  organizations: Organization[];
  setCurrentOrg: (orgSlug: string) => void;
  loading: boolean;
  error: any;
  isSwitching: boolean;
}

const OrganizationContext = createContext<OrganizationContextType | null>(null);

interface OrganizationProviderProps {
  children: ReactNode;
}

export function OrganizationProvider({ children }: OrganizationProviderProps) {
  const [currentOrgSlug, setCurrentOrgSlug] = useState<string>('acme-corp');
  const [currentOrg, setCurrentOrg] = useState<Organization | null>(null);
  const [isSwitching, setIsSwitching] = useState(false);
  const apolloClient = useApolloClient();

  // Fetch organizations
  const { data: orgsData, loading, error } = useQuery(GET_ORGANIZATIONS);

  const organizations = orgsData?.allOrganizations || [];

  // Set current organization when organizations are loaded
  useEffect(() => {
    if (organizations.length > 0 && !currentOrg) {
      const org = organizations.find(o => o.slug === currentOrgSlug);
      if (org) {
        setCurrentOrg(org);
      } else {
        // Fallback to first organization if current slug not found
        setCurrentOrg(organizations[0]);
        setCurrentOrgSlug(organizations[0].slug);
      }
    }
  }, [organizations, currentOrgSlug, currentOrg]);

  const setCurrentOrgHandler = async (orgSlug: string) => {
    const org = organizations.find(o => o.slug === orgSlug);
    if (org && org.slug !== currentOrgSlug) {
      setIsSwitching(true);
      
      try {
        // Store in localStorage for persistence
        localStorage.setItem('current-organization', orgSlug);
        
        // Clear Apollo cache when switching organizations
        await apolloClient.clearStore();
        
        // Update organization state
        setCurrentOrg(org);
        setCurrentOrgSlug(orgSlug);
        
        // Refetch all active queries to get fresh data
        await apolloClient.refetchQueries({
          include: 'active'
        });
        
      } catch (error) {
        console.error('Error switching organization:', error);
      } finally {
        setIsSwitching(false);
      }
    }
  };

  // Load organization from localStorage on mount
  useEffect(() => {
    const savedOrg = localStorage.getItem('current-organization');
    if (savedOrg && savedOrg !== currentOrgSlug) {
      setCurrentOrgSlug(savedOrg);
    }
  }, []);

  const value: OrganizationContextType = {
    currentOrg,
    organizations,
    setCurrentOrg: setCurrentOrgHandler,
    loading,
    error,
    isSwitching,
  };

  return (
    <OrganizationContext.Provider value={value}>
      {children}
    </OrganizationContext.Provider>
  );
}

export const useOrganization = () => {
  const context = useContext(OrganizationContext);
  if (!context) {
    throw new Error('useOrganization must be used within OrganizationProvider');
  }
  return context;
};
