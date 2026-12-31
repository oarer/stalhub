import type { ImageProps } from 'next/image'
import { Avatar } from './avatar'

interface UserAvatarProps extends Omit<ImageProps, 'src' | 'alt' | 'id'> {
	username: string
	id: number
}

export function UserAvatar({ username, id, ...props }: UserAvatarProps) {
	return (
		<Avatar
			{...props}
			src={`${process.env.NEXT_PUBLIC_API}/api/v1/users/avatar/${id}`}
			unoptimized
			username={username}
		/>
	)
}

export default UserAvatar
