import type { ImageProps } from 'next/image'
import { Avatar } from '@/components/ui'

interface AvatarCardProps extends Omit<ImageProps, 'src' | 'alt' | 'id'> {
	username: string
	id: number
}

export default function UserAvatar({
	username,
	id,
	...props
}: AvatarCardProps) {
	return (
		<Avatar
			{...props}
			src={`${process.env.NEXT_PUBLIC_API}/api/v1/users/avatar/${id}`}
			unoptimized
			username={username}
		/>
	)
}
