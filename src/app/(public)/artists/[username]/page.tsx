import { ArtistView } from '@/features/commissions'

export default async function Page({
	params,
}: {
	params: Promise<{ username: string }>
}) {
	const { username } = await params
	return <ArtistView username={username} />
}
