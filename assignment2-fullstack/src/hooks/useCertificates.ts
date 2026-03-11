'use client';

import { useQuery } from '@tanstack/react-query';
import { PaginatedResponse, Certificate } from '@/lib/types';

export function useCertificates(page: number, perPage = 20) {
  return useQuery<PaginatedResponse<Certificate>>({
    queryKey: ['certificates', page, perPage],
    queryFn: async () => {
      const res = await fetch(`/api/certificates?page=${page}&per_page=${perPage}`);
      if (!res.ok) throw new Error('Failed to fetch');
      return res.json();
    },
    staleTime: 30_000,
  });
}
