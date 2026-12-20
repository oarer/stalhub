import { Badge } from '@/components/app-ui/badge'
import { getLocale } from '@/lib/getLocale'
import type { Achievements } from '@/types/player.type'
import { messageToString } from '@/utils/itemUtils'
import { ACHIEVEMENTS_MAP } from '@/utils/player/AchievementsParse'

export default function AchievementsView({ data }: { data: Achievements[] }) {
	const locale = getLocale()
	return (
		<div className="flex flex-col gap-2">
			{data.map((ach) => {
				const achievement = ACHIEVEMENTS_MAP[ach]

				if (!achievement) return null

				return (
					<div className="flex gap-2" key={ach}>
						<Badge
							className={`bg-primary/50 text-sms flex min-w-9 items-center justify-center self-center p-2 font-mono`}
						>
							{achievement.point}
						</Badge>

						<div className="flex flex-col gap-1">
							<p className="text-primary">
								{messageToString(achievement.title, locale)}
							</p>
							<p className="text-sm">
								{messageToString(
									achievement.description,
									locale
								)}
							</p>
						</div>
					</div>
				)
			})}
		</div>
	)
}
