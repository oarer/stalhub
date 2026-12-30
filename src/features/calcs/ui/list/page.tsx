'use client'

import { Icon } from '@iconify/react'
import { motion } from 'motion/react'
import { useTranslations } from 'next-intl'
import { mtsExtended, mtsWide } from '@/app/fonts'
import { Card } from '@/components/ui'
import { toolsList } from '@/constants/tools.const'
import { cn } from '@/shared/lib/cn'

export default function ToolsListView() {
	const t = useTranslations()

	return (
		<div className="flex min-w-0 flex-col gap-7">
			<h1
				className={`${mtsExtended.className} text-[28px] leading-none`}
			>
				{t('toolsList.title')}
			</h1>
			<p className="text-muted-foreground text-sm">
				{t('toolsList.subtitle')}
			</p>

			<div className="grid max-w-355 grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
				{toolsList.map((tool, index) => (
					<motion.div
						className="h-full"
						initial={{ y: 30, opacity: 0 }}
						key={tool.id}
						transition={{ duration: 0.6, delay: index * 0.1 }}
						viewport={{ once: true }}
						whileInView={{ y: 0, opacity: 1 }}
					>
						<Card.Link
							className={cn(
								'flex h-full w-full flex-col justify-start gap-3 p-10 text-left duration-400 hover:brightness-125',
								index % 2 === 0 &&
									'bg-[radial-gradient(105.38%_145.07%_at_41.4%_40.19%,#38bdf82b_0,#ff6aa900_65%)]'
							)}
							href={tool.link}
						>
							<div className="flex items-center gap-2">
								<div className="bg-0/10 rounded-lg p-2">
									<Icon
										className="text-primary text-3xl"
										icon={tool.icon}
									/>
								</div>
								<p
									className={`${mtsWide.className} text-xl text-neutral-800 dark:text-neutral-100`}
								>
									{t(tool.title)}
								</p>
							</div>

							<p
								className={`font-mono text-[13px] text-neutral-600 dark:text-neutral-400`}
							>
								{t(tool.desc)}
							</p>
						</Card.Link>
					</motion.div>
				))}
			</div>
		</div>
	)
}
