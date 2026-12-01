'use client'

import { Icon } from '@iconify/react'
import { motion, useReducedMotion } from 'motion/react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { mtsExtended, mtsWide } from '@/app/fonts'
import { CLink } from '@/components/ui/Link'
import { useWinterEnabled } from '@/stores/useWinter.store'
import styles from '../../../shared/styles/Hero.module.css'

const CHIBIS = [
	{
		src: '/public/images/landing/chibis/clan.png',
		className: 'right-[24%] bottom-[26%] w-16 sm:w-20 lg:w-24',
		delay: 2.4,
		rotate: 3,
	},
]

export default function Hero() {
	const t = useTranslations('landing.awards_hero')
	const shouldReduceMotion = useReducedMotion()
	const winterEnabled = useWinterEnabled()

	const rise = (delay: number) => ({
		initial: {
			y: shouldReduceMotion ? 0 : 22,
			opacity: 0,
		},
		animate: { y: 0, opacity: 1 },
		transition: {
			duration: shouldReduceMotion ? 0.01 : 0.55,
			delay: shouldReduceMotion ? 0 : delay,
			ease: [0.22, 1, 0.36, 1] as const,
		},
	})

	return (
		<section
			className="relative min-h-dvh scroll-mt-24 overflow-visible pt-10 pb-20 md:pt-16 md:pb-28"
			id="hero"
		>
			<div className="mx-auto grid w-full items-center gap-14 lg:grid-cols-[1.1fr_0.95fr] lg:gap-16">
				<div className="flex min-w-0 flex-col gap-6">
					<motion.h1
						className={`${mtsWide.className} text-foreground text-[34px] leading-[1.06] font-semibold tracking-tight text-balance sm:text-5xl xl:text-[56px]`}
						{...rise(0.06)}
					>
						{t.rich('title', {
							primary: (chunks) => (
								<span className="text-primary">{chunks}</span>
							),
						})}
					</motion.h1>

					<motion.p
						className={`${mtsExtended.className} text-muted-foreground max-w-xl text-[15px] leading-relaxed font-medium sm:text-base`}
						{...rise(0.14)}
					>
						{t('news')}
					</motion.p>

					<motion.div
						className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6"
						{...rise(0.22)}
					>
						<CLink
							className={`${mtsExtended.className} w-full justify-center gap-2 rounded-xl border-2 font-semibold sm:w-auto`}
							href="/awards"
							size="lg"
							variant="primary"
						>
							<Icon
								aria-hidden="true"
								className="text-xl"
								icon="lucide:trophy"
							/>
							{t('cta')}
						</CLink>
					</motion.div>
				</div>

				<motion.figure
					animate={{ opacity: 1, scale: 1 }}
					className="relative mx-auto w-full max-w-xl lg:mx-0 lg:max-w-none"
					initial={{
						opacity: 0,
						scale: shouldReduceMotion ? 1 : 0.97,
					}}
					transition={{
						duration: shouldReduceMotion ? 0.01 : 0.7,
						delay: shouldReduceMotion ? 0 : 0.16,
					}}
				>
					<div className={`relative mt-4 aspect-4/3 ${styles.scene}`}>
						<div aria-hidden="true" className={styles.sceneGlow} />
						<div
							aria-hidden="true"
							className="pointer-events-none absolute inset-0"
						>
							{CHIBIS.map((chibi) => (
								<motion.div
									animate={
										shouldReduceMotion
											? undefined
											: {
													y: [0, -10, 0],
													rotate: [
														chibi.rotate,
														chibi.rotate + 2,
														chibi.rotate,
													],
												}
									}
									className={`absolute opacity-90 ${styles.chibi} ${chibi.className}`}
									initial={{
										opacity: 0,
										scale: shouldReduceMotion ? 1 : 0.8,
									}}
									key={chibi.src}
									transition={{
										y: {
											duration: 6,
											repeat: Number.POSITIVE_INFINITY,
											ease: 'easeInOut',
											delay: chibi.delay,
										},
										rotate: {
											duration: 6,
											repeat: Number.POSITIVE_INFINITY,
											ease: 'easeInOut',
											delay: chibi.delay,
										},
										opacity: {
											duration: shouldReduceMotion
												? 0.01
												: 0.6,
											delay: shouldReduceMotion
												? 0
												: chibi.delay,
										},
										scale: {
											duration: shouldReduceMotion
												? 0.01
												: 0.6,
											delay: shouldReduceMotion
												? 0
												: chibi.delay,
										},
									}}
									viewport={{ once: true }}
									whileInView={{ opacity: 0.9, scale: 1 }}
								>
									<div
										aria-hidden="true"
										className={styles.chibiGlow}
									/>
									<Image
										alt=""
										className="relative h-auto w-full object-contain"
										height={3200}
										sizes="(min-width: 1024px) 176px, (min-width: 640px) 144px, 112px"
										src={chibi.src}
										width={3200}
									/>
								</motion.div>
							))}
						</div>

						<Image
							alt=""
							className={`relative z-10 object-contain ${styles.heroImage}`}
							fill
							priority
							sizes="(min-width: 1024px) 46vw, (min-width: 640px) 90vw, 100vw"
							src="/public/images/landing/awards_5.png"
						/>
					</div>
				</motion.figure>
			</div>
		</section>
	)
}
