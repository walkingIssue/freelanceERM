import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {
    QueryClient,
    QueryClientProvider
} from '@tanstack/react-query'
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"

import './index.css'
import App from './App.tsx'

const tanstackClient = new QueryClient();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
      <QueryClientProvider client={tanstackClient}>
        <App />
        <ReactQueryDevtools initialIsOpen={false}/>
      </QueryClientProvider>
  </StrictMode>
)
