'use client'

import { useParams } from 'next/navigation'
import { ClanAdminDetailView } from '@/features/admin'

export default function AdminClanDetailPage() {
	const params = useParams<{ clanId: string }>()

	return <ClanAdminDetailView clanId={params.clanId} />
}
