import { ArtEditView } from '@/features/art-editor'

export default async function Page({
	params,
}: {
	params: Promise<{ id: string }>
}) {
	const { id } = await params

	return <ArtEditView artId={id} />
}
