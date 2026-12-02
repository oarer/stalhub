import { queryOptions, useMutation } from '@tanstack/react-query'
import type { AdminBadge } from '@/types/admin.type'
import { adminBadgeService } from './badge.service'

class AdminBadgeQueries {
	list() {
		return queryOptions<AdminBadge[]>({
			queryKey: ['admin', 'badges'],
			queryFn: () => adminBadgeService.list(),
			staleTime: 1000 * 60,
		})
	}

	getUserBadges(userId: number) {
		return queryOptions<AdminBadge[]>({
			queryKey: ['admin', 'user', userId, 'badges'],
			queryFn: () => adminBadgeService.getUserBadges(userId),
			staleTime: 1000 * 30,
		})
	}
}

export const adminBadgeQueries = new AdminBadgeQueries()

export const useUploadBadgeImage = () =>
	useMutation({
		mutationFn: ({
			file,
			previousUrl,
		}: {
			file: File
			previousUrl?: string
		}) => adminBadgeService.uploadImage(file, previousUrl),
	})
