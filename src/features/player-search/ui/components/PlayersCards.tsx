import { Icon } from '@iconify/react'
import { useTranslations } from 'next-intl'
import { mtsWide } from '@/app/fonts'
import { Card } from '@/components/app-ui/card'
import { Tooltip } from '@/components/ui'
import type { PlayerStatsResponse } from '@/types/player.type'
import { PlayersList } from './PlayersList'

type Props = {
	popular: PlayerStatsResponse[]
	recent: PlayerStatsResponse[]
}

export default function PlayersCards({ popular, recent }: Props) {
	const t = useTranslations()

	return (
		<div className="grid w-full grid-cols-1 gap-6 md:grid-cols-2">
			<Card.Root className="w-full">
				<Card.Header>
					<Card.Title as="h2" className="items-center">
						<Icon icon="lucide:chart-column" />
						<span
							className={`${mtsWide.className} text-[15px] tracking-tight uppercase`}
						>
							{t('playerSearch.popular_title')}
						</span>
					</Card.Title>
				</Card.Header>
				<Card.Content className="border-primary border-t pt-2">
					<PlayersList data={popular} />
				</Card.Content>
			</Card.Root>
			<Card.Root className="w-full">
				<Card.Header>
					<Tooltip.Root>
						<Tooltip.Trigger asChild>
							<Card.Title
								as="h2"
								className="items-center"
								tabIndex={0}
							>
								<Icon icon="lucide:clock-fading" />
								<span
									className={`${mtsWide.className} text-[15px] tracking-tight uppercase`}
								>
									{t('playerSearch.recent_title')}
								</span>
							</Card.Title>
						</Tooltip.Trigger>
						<Tooltip.Content>
							{t('playerSearch.recent_tooltip')}
						</Tooltip.Content>
					</Tooltip.Root>
				</Card.Header>
				<Card.Content className="border-primary border-t pt-2">
					<PlayersList data={recent} />
				</Card.Content>
			</Card.Root>
		</div>
	)
}
