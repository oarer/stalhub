'use client'

import { useParams } from 'next/navigation'
import { UserDetailView } from '@/features/admin'

export default function AdminUserDetailPage() {
	const params = useParams<{ userId: string }>()

	return <UserDetailView userId={Number(params.userId)} />
}
