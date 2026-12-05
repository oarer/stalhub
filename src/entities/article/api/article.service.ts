import type { PaginatedResponse } from '@/entities/user'
import { apiClient } from '@/shared/api/client'
import type {
	Article,
	ArticleCreate,
	ArticleUpdate,
	ArticleVersion,
} from '../model/article.type'

function normalizeTags(tags: unknown): string[] {
	if (Array.isArray(tags)) {
		return tags.filter((tag): tag is string => typeof tag === 'string')
	}
	if (typeof tags === 'string') {
		return tags
			.split(',')
			.map((tag) => tag.trim())
			.filter(Boolean)
	}
	return []
}

function normalizeArticle(article: Article): Article {
	return {
		...article,
		tags: normalizeTags((article as { tags?: unknown }).tags),
	}
}

function normalizePage(
	response: PaginatedResponse<Article>
): PaginatedResponse<Article> {
	return {
		...response,
		data: Array.isArray(response.data)
			? response.data.map(normalizeArticle)
			: [],
	}
}

class ArticleService {
	async list({
		take = 20,
		page = 1,
		status,
	}: {
		take?: number
		page?: number
		status?: string
	} = {}): Promise<PaginatedResponse<Article>> {
		const { data } = await apiClient.get<PaginatedResponse<Article>>(
			'/api/v1/articles',
			{ params: { take, page, status } }
		)
		return normalizePage(data)
	}

	async mine({
		take = 20,
		page = 1,
	} = {}): Promise<PaginatedResponse<Article>> {
		const { data } = await apiClient.get<PaginatedResponse<Article>>(
			'/api/v1/articles/mine',
			{ params: { take, page } }
		)
		return normalizePage(data)
	}

	async publicList({
		take = 20,
		page = 1,
		type,
	}: {
		take?: number
		page?: number
		type?: string
	} = {}): Promise<PaginatedResponse<Article>> {
		const { data } = await apiClient.get<PaginatedResponse<Article>>(
			'/api/v1/articles/public',
			{ params: { take, page, type } }
		)
		return normalizePage(data)
	}

	async get(id: string): Promise<Article> {
		const { data } = await apiClient.get<Article>(`/api/v1/articles/${id}`)
		return normalizeArticle(data)
	}

	async create(article: ArticleCreate): Promise<Article> {
		const { data } = await apiClient.post<Article>(
			'/api/v1/articles',
			article
		)
		return normalizeArticle(data)
	}

	async uploadImage(id: string, file: File): Promise<string> {
		const form = new FormData()
		form.append('file', file)
		const { data } = await apiClient.post<{ url: string }>(
			`/api/v1/articles/${id}/image`,
			form,
			{
				headers: { 'Content-Type': 'multipart/form-data' },
				// Файлы грузятся дольше глобальных 10с apiClient.
				timeout: 0,
			}
		)
		return data.url
	}

	async update(id: string, article: ArticleUpdate): Promise<Article> {
		const { data } = await apiClient.patch<Article>(
			`/api/v1/articles/${id}`,
			article
		)
		return normalizeArticle(data)
	}

	async delete(id: string): Promise<void> {
		await apiClient.delete(`/api/v1/articles/${id}`)
	}

	async setStatus(
		id: string,
		status: string,
		reason?: string
	): Promise<void> {
		await apiClient.patch(`/api/v1/articles/${id}/status`, {
			status,
			reason,
		})
	}

	async submit(id: string): Promise<void> {
		await apiClient.post(`/api/v1/articles/${id}/submit`)
	}

	async getVersions(id: string): Promise<ArticleVersion[]> {
		const { data } = await apiClient.get<ArticleVersion[]>(
			`/api/v1/articles/${id}/versions`
		)
		return data
	}

	async getVersion(id: string, versionId: string): Promise<ArticleVersion> {
		const { data } = await apiClient.get<ArticleVersion>(
			`/api/v1/articles/${id}/versions/${versionId}`
		)
		return data
	}

	async star(id: string): Promise<void> {
		await apiClient.post(`/api/v1/articles/${id}/star`)
	}

	async unstar(id: string): Promise<void> {
		await apiClient.delete(`/api/v1/articles/${id}/star`)
	}

	async getDigest(id: string): Promise<{
		digest: string
		model: string
		fallback: boolean
	}> {
		const { data } = await apiClient.post<{
			digest: string
			model: string
			fallback: boolean
		}>(`/api/v1/articles/${id}/digest`)
		return data
	}

	async publishBlog(
		id: string,
		payload: {
			digest: string
			targets?: ('tg' | 'ds')[]
			with_cover?: boolean
		}
	): Promise<{
		url: string
		withCover: boolean
		cover_error?: string
		tg?: { ok: boolean; message_id?: number; error?: string }
		ds?: { ok: boolean; message_id?: string; error?: string }
	}> {
		const { data } = await apiClient.post(
			`/api/v1/articles/${id}/publish`,
			payload
		)
		return data
	}
}

export const articleService = new ArticleService()
