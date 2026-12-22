import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getCounters, getItems, getOrders, getTemples, type OrdersQuery } from '../api'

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

export const useOrders = (query: OrdersQuery) =>
  useQuery({
    queryKey: ['orders', query],
    queryFn: () => getOrders(query),
    // Keep showing the old page while the next one loads.
    placeholderData: keepPreviousData,
  })
