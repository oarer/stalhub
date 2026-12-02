'use client'

import { Icon } from '@iconify/react'
import { motion } from 'motion/react'
import { useTranslations } from 'next-intl'
import { mtsWide } from '@/app/fonts'
import { Card } from '@/components/ui/Card'
import { Divider } from '@/components/ui/Divider'
import { CLink } from '@/components/ui/Link'
import type { LinksSectionProps } from '@/features/about/model/about.types'
import { view } from '../motion'

export function LinksSection({
	contactLinks,
	supportLinks,
}: LinksSectionProps) {
	const t = useTranslations()

	return (
		<Card.Root className="mt-24 grid grid-cols-1 gap-4 md:grid-cols-[1fr_auto_1fr]">
			<div className="flex flex-col gap-2">
				<motion.h1
					{...view}
					className={`${mtsWide.className} flex items-center gap-3 px-3 text-[15px] font-semibold tracking-wider uppercase`}
				>
					<span className="bg-card flex items-center rounded-lg p-2">
						<Icon
							className="text-primary size-5"
							icon="lucide:link"
						/>
					</span>
					{t('about.contact_us')}
				</motion.h1>

				<div className="flex flex-col gap-2">
					{contactLinks.map((link) => (
						<motion.div key={link.label} {...view}>
							<CLink
								className="group/link flex justify-start gap-3 p-3 transition-colors duration-300"
								externalIcon={false}
								href={link.href}
								variant="secondary"
							>
								<div className="bg-border/10 text-primary group-hover/link:bg-border/20 flex items-center rounded-lg p-2 transition-colors duration-300">
									<Icon className="size-5" icon={link.icon} />
								</div>
								<div className="flex flex-col">
									<p className="group-hover/link:text-primary text-sm font-medium transition-colors">
										{t(link.label)}
									</p>
									<span className="text-muted-foreground text-xs">
										{t(link.description)}
									</span>
								</div>
							</CLink>
						</motion.div>
					))}
				</div>
			</div>

			<Divider
				className="via-border bg-gradient-to-b from-transparent to-transparent"
				orientation="vertical"
			/>

			<div className="flex flex-col gap-2" id="links">
				<motion.h1
					{...view}
					className={`${mtsWide.className} flex items-center gap-3 px-3 text-[15px] font-semibold tracking-wider uppercase`}
				>
					<span className="bg-card flex items-center rounded-lg p-2">
						<Icon
							className="text-primary size-5"
							icon="lucide:link"
						/>
					</span>
					{t('about.useful_links')}
				</motion.h1>

				<div className="flex flex-col gap-2">
					{supportLinks.map((link) => (
						<motion.div key={link.label} {...view}>
							<CLink
								className="group/link flex justify-start gap-3 p-3 transition-colors duration-300"
								externalIcon={false}
								href={link.href}
								variant="secondary"
							>
								<div className="bg-border/10 text-primary group-hover/link:bg-border/20 flex items-center rounded-lg p-2 transition-colors duration-300">
									<Icon className="size-5" icon={link.icon} />
								</div>
								<div className="flex flex-col">
									<p className="group-hover/link:text-primary text-sm font-medium transition-colors">
										{t(link.label)}
									</p>
									<span className="text-muted-foreground text-xs">
										{t(link.description)}
									</span>
								</div>
							</CLink>
						</motion.div>
					))}
				</div>
			</div>
		</Card.Root>
	)
}
