import { useQuery } from "@tanstack/react-query"

import {
    type ApiHealth,
    apiHealth 
} from '../api/health.ts'


export function useHealth(){

    return useQuery({
        queryKey: ["backend-health"],
        queryFn: apiHealth,
        enabled: false,
    })
}

