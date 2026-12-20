import { Icon, type IconifyIcon } from '@iconify/react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { mtsExtended } from '@/app/fonts'
import { Button } from '@/components/app-ui/button'

type ErrorContentProps = {
	title?: string
	description: string
	buttonIcon: IconifyIcon | string
	buttonLabel: string
	onButtonClick?: () => void
}

export default function ErrorContent({
	title,
	description,
	buttonIcon,
	buttonLabel,
	onButtonClick,
}: ErrorContentProps) {
	const t = useTranslations()
	const router = useRouter()

	return (
		<div className="flex max-w-md flex-col gap-2">
			<h1
				className={`${mtsExtended.className} text-3xl font-semibold tracking-widest uppercase`}
			>
				{title ?? t('errors.oops')}
			</h1>
			<p
				className={`${mtsExtended.className} dark:text-foreground/90 text-xl font-medium`}
			>
				{description}
			</p>
			<Button
				className="gap-2"
				onClick={onButtonClick ?? (() => router.push('/'))}
				variant="outline"
			>
				<Icon icon={buttonIcon} />
				<span className={`font-mono font-semibold`}>{buttonLabel}</span>
			</Button>
		</div>
	)
}
