import React, { createContext, useContext, useState, useCallback } from 'react';
import type { SelectedService } from '../types';

interface ServiceSelectionContextType {
  selectedServices: SelectedService[];
  addService: (service: SelectedService) => void;
  removeService: (id: string) => void;
  toggleService: (service: SelectedService) => void;
  isSelected: (id: string) => boolean;
  clearSelection: () => void;
  count: number;
}

const ServiceSelectionContext = createContext<ServiceSelectionContextType | null>(null);

export const ServiceSelectionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedServices, setSelectedServices] = useState<SelectedService[]>([]);

  const addService = useCallback((service: SelectedService) => {
    setSelectedServices((prev) => {
      if (prev.find((s) => s.id === service.id)) return prev;
      return [...prev, service];
    });
  }, []);

  const removeService = useCallback((id: string) => {
    setSelectedServices((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const toggleService = useCallback(
    (service: SelectedService) => {
      setSelectedServices((prev) => {
        if (prev.find((s) => s.id === service.id)) {
          return prev.filter((s) => s.id !== service.id);
        }
        return [...prev, service];
      });
    },
    []
  );

  const isSelected = useCallback(
    (id: string) => selectedServices.some((s) => s.id === id),
    [selectedServices]
  );

  const clearSelection = useCallback(() => setSelectedServices([]), []);

  return (
    <ServiceSelectionContext.Provider
      value={{
        selectedServices,
        addService,
        removeService,
        toggleService,
        isSelected,
        clearSelection,
        count: selectedServices.length,
      }}
    >
      {children}
    </ServiceSelectionContext.Provider>
  );
};

export const useServiceSelection = (): ServiceSelectionContextType => {
  const ctx = useContext(ServiceSelectionContext);
  if (!ctx) throw new Error('useServiceSelection must be used within ServiceSelectionProvider');
  return ctx;
};
