"use client";

import { createContext, useContext, useState, ReactNode, useCallback } from "react";

export interface Category {
  _id: string;
  name: string;
}

export interface Service {
  _id: string
  name: string
  description: string
  price: number
  duration: number
  category: string | Category
  availableTimes: string[]
}

export interface Professional {
  _id: string;
  name: string;
  services: Service[]
  image: string
}

type AppointmentsContextType = {
  services: Service[];
  professionals: Professional[];
  categories: Category[];
  isLoading: boolean;
  fetchServicesAndProfessionals: (token: string | undefined) => Promise<void>;
  fetchCategories: (token: string | undefined) => Promise<void>;
};

const defaultContext: AppointmentsContextType = {
  services: [],
  professionals: [],
  categories: [],
  isLoading: false,
  fetchServicesAndProfessionals: async () => {},
  fetchCategories: async () => {},
};

const AppointmentsContext = createContext<AppointmentsContextType>(defaultContext);

export function AppointmentsProvider({ children }: { children: ReactNode }) {
  const [services, setServices] = useState<Service[]>([]);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const fetchServicesAndProfessionals = useCallback(async (token?: string) => {
    setIsLoading(true);
    try {
      const headers: Record<string, string> = {};
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const servicesResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/services`, {
        headers,
      });

      if (servicesResponse.ok) {
        const servicesData = await servicesResponse.json();
        setServices(servicesData);
      } else {
        console.error("Erro ao carregar serviços");
      }

      const professionalsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/professionals`, {
        headers,
      });

      if (professionalsResponse.ok) {
        const professionalsData = await professionalsResponse.json();
        setProfessionals(professionalsData);
      } else {
        console.error("Erro ao carregar profissionais");
      }
    } catch (error) {
      console.error("Erro ao buscar serviços e profissionais:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchCategories = useCallback(async (token?: string) => {
    setIsLoading(true);
    try {
      const headers: Record<string, string> = {};
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const categoriesResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`, {
        headers,
      });

      if (categoriesResponse.ok) {
        const categoriesData = await categoriesResponse.json();
        setCategories(categoriesData);
      } else {
        console.error("Erro ao carregar categorias");
      }
    } catch (error) {
      console.error("Erro ao buscar categorias:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <AppointmentsContext.Provider
      value={{
        services,
        professionals,
        categories,
        isLoading,
        fetchServicesAndProfessionals,
        fetchCategories,
      }}
    >
      {children}
    </AppointmentsContext.Provider>
  );
}

export const useAppointments = () => {
  const context = useContext(AppointmentsContext);
  if (!context) {
    throw new Error("useAppointments deve ser usado dentro de um AppointmentsProvider");
  }
  return context;
};