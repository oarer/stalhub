import { useTranslations } from 'next-intl'
import { Card } from '@/components/app-ui/card'
import { Divider } from '@/components/ui'
import type { Locale, Message } from '@/entities/items'
import { messageToString } from '@/utils/itemUtils'

type Props = {
	level: string
	titles: Message[]
	locale: Locale
}

export function BarterHeader({ level, titles, locale }: Props) {
	const t = useTranslations()

	return (
		<Card.Header className="flex gap-2">
			<Card.Title>
				{t('barter.lvl_req')}: {level}
			</Card.Title>
			<Divider className="my-2" />
			<Card.Description
				as="div"
				className="flex flex-col justify-start gap-2"
			>
				<h4 className={`text-md`}>{t('barter.base')}:</h4>
				<div className="flex flex-wrap">
					{titles.map((title, index) => (
						<span
							className="flex items-center"
							key={`${title}-${index}`}
						>
							<span className="text-foreground/90">
								{messageToString(title, locale)}
							</span>
							{index !== titles.length - 1 && (
								<span className="mx-1">,</span>
							)}
						</span>
					))}
				</div>
			</Card.Description>
		</Card.Header>
	)
}
