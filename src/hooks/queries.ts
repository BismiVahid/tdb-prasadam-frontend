import { useQuery } from '@tanstack/react-query'
import { getCounters, getItems, getTemples } from '../api'

export const useTemples = () =>
  useQuery({ queryKey: ['temples'], queryFn: getTemples, staleTime: Infinity })

export const useItems = (templeId: string | null) =>
  useQuery({
    queryKey: ['items', templeId],
    queryFn: () => getItems(templeId as string),
    enabled: templeId !== null,
  })

export const useCounters = (templeId: string | null) =>
  useQuery({
    queryKey: ['counters', templeId],
    queryFn: () => getCounters(templeId as string),
    enabled: templeId !== null,
  })
