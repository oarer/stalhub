'use client'

import { useSuspenseQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { Card } from '@/components/ui'
import AchievementBadge from '@/components/domain/user/AchievementBadge'
import { achievementQueries } from '@/entities/achievement'

export default function UserAchievements({ userId }: { userId: number }) {
	const t = useTranslations()
	const { data: achievements } = useSuspenseQuery(
		achievementQueries.forUser(userId)
	)

	return (
		<section className="flex flex-col gap-3">
			<h2 className="text-xl">
				{t('users.achievements.title')}
			</h2>
			{achievements.length > 0 ? (
				<Card.Root className="flex flex-wrap gap-2 p-3">
					{achievements.map(({ achievement, unlocked_at }) => (
						<AchievementBadge
							achievement={achievement}
							key={achievement.id}
							unlockedAt={unlocked_at}
						/>
					))}
				</Card.Root>
			) : (
				<p className="text-foreground text-sm">
					{t('users.achievements.empty')}
				</p>
			)}
		</section>
	)
}
