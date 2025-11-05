'use client';
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api from '@/lib/apiHelpers';

interface Client {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  cin?: string;
  pan?: string;
  gstin?: string;
  entityType?: string;
}

interface ActiveClientContextType {
  activeClient: Client | null;
  clients: Client[];
  loading: boolean;
  selectClient: (clientId: string) => Promise<{ success: boolean; error?: string; client?: Client }>;
  refreshClients: () => Promise<void>;
}

const ActiveClientContext = createContext<ActiveClientContextType | undefined>(undefined);

export const ActiveClientProvider = ({ children }: { children: ReactNode }) => {
  const [activeClient, setActiveClient] = useState<Client | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClients();
    const storedClient = localStorage.getItem('activeClient');
    if (storedClient) {
      try {
        setActiveClient(JSON.parse(storedClient));
      } catch (error) {
        console.error('Failed to parse active client:', error);
      }
    }
  }, []);

  const fetchClients = async () => {
    try {
      const response = await api.get('/clients');
      setClients(response.data);
    } catch (error) {
      console.error('Failed to fetch clients:', error);
    } finally {
      setLoading(false);
    }
  };

  const selectClient = async (clientId: string) => {
    try {
      // Full client details API call
      const response = await api.get(`/clients/${clientId}`);
      const clientData = response.data;

      // Backend session management
      await api.post('/users/sessions/activeclient', {
        clientId: clientData.id
      });

      // LocalStorage persistence
      localStorage.setItem('activeClient', JSON.stringify(clientData));
      setActiveClient(clientData);

      return { success: true, client: clientData };
    } catch (error: any) {
      return { success: false, error: error.response?.data?.message || 'Failed to select client' };
    }
  };

  const refreshClients = async () => {
    await fetchClients();
  };

  return (
    <ActiveClientContext.Provider value={{
      activeClient,
      clients,
      loading,
      selectClient,
      refreshClients
    }}>
      {children}
    </ActiveClientContext.Provider>
  );
};

export const useActiveClient = () => {
  const context = useContext(ActiveClientContext);
  if (!context) {
    throw new Error('useActiveClient must be used within an ActiveClientProvider');
  }
  return context;
};
