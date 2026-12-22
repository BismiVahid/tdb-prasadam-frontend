import { useQuery } from '@tanstack/react-query'
import { getItems, getTemples } from '../api'

export const useTemples = () =>
  useQuery({ queryKey: ['temples'], queryFn: getTemples, staleTime: Infinity })

export const useItems = (templeId: string | null) =>
  useQuery({
    queryKey: ['items', templeId],
    queryFn: () => getItems(templeId as string),
    enabled: templeId !== null,
  })
