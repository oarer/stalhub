import Image, { type ImageProps } from 'next/image'
import { cn } from '@/shared/lib/cn'

export interface AvatarProps extends Omit<ImageProps, 'alt' | 'src'> {
	username: string
	src: string
}

export function Avatar({ username, src, className, ...props }: AvatarProps) {
	return (
		<Image
			alt={`${username}'s avatar`}
			className={cn('shrink-0 rounded-xl object-cover', className)}
			src={src}
			{...props}
		/>
	)
}

export default Avatar
