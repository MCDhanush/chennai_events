import { useState, useEffect, useCallback } from 'react';
import { servicesApi } from '../services/api';
import type { Service } from '../types';

interface UseServicesReturn {
  services: Service[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const useServices = (): UseServicesReturn => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchServices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await servicesApi.getAll();
      setServices(data);
    } catch {
      setError('Failed to load services. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  return { services, loading, error, refetch: fetchServices };
};

interface UseServiceReturn {
  service: Service | null;
  loading: boolean;
  error: string | null;
}

export const useService = (id: string): UseServiceReturn => {
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    servicesApi
      .getById(id)
      .then(setService)
      .catch(() => setError('Service not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  return { service, loading, error };
};
