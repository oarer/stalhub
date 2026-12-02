import axios from 'axios'
import { serverFetchAdapter } from './client'

export const httpClient = axios.create()

if (typeof window === 'undefined') {
	httpClient.defaults.adapter = serverFetchAdapter
}
