'use client'

import { useParams } from 'next/navigation'
import { DisputeDetailView } from '@/features/admin-disputes'

export default function AdminDisputeDetailPage() {
	const params = useParams<{ caseId: string }>()

	return <DisputeDetailView caseId={params.caseId} />
}
