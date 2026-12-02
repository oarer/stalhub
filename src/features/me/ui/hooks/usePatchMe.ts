'use client'

import { useMutation } from '@tanstack/react-query'
import type { UpdateUserSettingsDto } from '@/entities/user'
import { userService } from '@/entities/user'
import { getQueryClient } from '@/providers/QueryProvider'

export function usePatchMe() {
	const queryClient = getQueryClient()

	return useMutation({
		mutationFn: (data: UpdateUserSettingsDto) => userService.patchMe(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['user'] })
		},
	})
}
