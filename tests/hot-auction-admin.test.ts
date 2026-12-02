import { describe, expect, test } from 'bun:test'

import {
	normalizeHotAuctionConfig,
	normalizeHotAuctionConnections,
	normalizeHotAuctionStats,
} from '@/entities/admin/api/hot-auction.service'

describe('hot-auction CRM normalisation', () => {
	test('maps the snake_case stats payload from the plan', () => {
		expect(
			normalizeHotAuctionStats({
				connections: 12,
				unique_users: 9,
				active_channels: 7,
				upstream_requests_per_minute: 28,
				cache_hits: 412,
				cache_misses: 96,
				errors: 2,
				dropped: 5,
				average_latency_ms: 183,
			})
		).toEqual({
			connections: 12,
			unique_users: 9,
			active_channels: 7,
			upstream_requests_per_min: 28,
			cache_hits: 412,
			cache_misses: 96,
			errors: 2,
			dropped: 5,
			avg_upstream_ms: 183,
		})
	})

	test('falls back to zeroes for a missing stats payload', () => {
		const stats = normalizeHotAuctionStats(null)
		expect(stats.connections).toBe(0)
		expect(stats.cache_hits).toBe(0)
		expect(stats.avg_upstream_ms).toBe(0)
	})

	test('accepts a bare config object without an extra wrapper', () => {
		const config = normalizeHotAuctionConfig({
			enabled: false,
			ttl_ms: 20000,
			jitter_min_ms: 100,
			jitter_max_ms: 900,
			max_items_per_conn: 3,
			max_conns_per_user: 2,
			max_connections: 500,
			max_channels: 250,
			allowed_regions: ['ru'],
			allowed_items: ['y57k'],
			auth_required: false,
			updated_at: '2026-11-28T10:00:00.000Z',
			updated_by: 5,
		})

		expect(config).toEqual({
			enabled: false,
			ttl_ms: 20000,
			jitter_min_ms: 100,
			jitter_max_ms: 900,
			max_items_per_conn: 3,
			max_conns_per_user: 2,
			max_connections: 500,
			max_channels: 250,
			allowed_regions: ['ru'],
			allowed_items: ['y57k'],
			auth_required: false,
			updated_at: '2026-11-28T10:00:00.000Z',
			updated_by: 5,
		})
	})

	test('defaults a config missing fields to the plan defaults', () => {
		const config = normalizeHotAuctionConfig({})
		expect(config.ttl_ms).toBe(15000)
		expect(config.jitter_min_ms).toBe(500)
		expect(config.jitter_max_ms).toBe(2500)
		expect(config.max_items_per_conn).toBe(2)
		expect(config.allowed_regions).toEqual(['ru', 'eu'])
		expect(config.enabled).toBe(true)
		expect(config.auth_required).toBe(true)
		expect(config.updated_by).toBeNull()
	})

	test('reads the {connections,total,limit,offset} collection', () => {
		const page = normalizeHotAuctionConnections({
			connections: [
				{
					id: 'c-1',
					user_id: 42,
					username: 'oarer',
					ip: '10.0.0.4',
					regions: ['ru'],
					subscriptions: [
						{ region: 'ru', item_id: 'y57k', game_id: '11205' },
					],
					connected_at: '2026-11-28T10:00:00.000Z',
					last_message_at: null,
					messages: 7,
				},
			],
			total: 1,
			limit: 24,
			offset: 0,
		})

		expect(page.total).toBe(1)
		expect(page.limit).toBe(24)
		expect(page.offset).toBe(0)
		expect(page.connections[0]).toMatchObject({
			id: 'c-1',
			user_id: 42,
			username: 'oarer',
			subscriptions: ['ru:y57k'],
			messages: 7,
		})
	})

	test('tolerates an empty or malformed collection', () => {
		expect(normalizeHotAuctionConnections(null)).toEqual({
			connections: [],
			total: 0,
			limit: 0,
			offset: 0,
		})
		expect(
			normalizeHotAuctionConnections({ connections: 'nope' }).connections
		).toEqual([])
	})
})
