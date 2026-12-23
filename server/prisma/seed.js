import 'dotenv/config'
import crypto from 'node:crypto'
import path from 'node:path'
import argon2 from 'argon2'
import dayjs from 'dayjs'
import { AppointmentStatus, Role } from '@prisma/client'
import { REFRESH_TOKEN_DAYS } from '#configs/cookie.config.js'
import { prisma } from '#configs/prisma.js'
import {
	SLOT_STEP_MINUTES,
	formatLocalDate,
	intervalsOverlap,
	minutesToTime,
	parseDateOnly,
	timeToMinutes
} from '#utils/date-time.js'
import { hashToken } from '#utils/hash-token.js'
import { cleanupOrphanUploads, ensureUploadAssets } from './seed-assets.js'
import {
	COMPLETED_VISITS,
	EXTRA_APPOINTMENTS,
	SEED_ADMINS,
	SEED_CLIENTS,
	SEED_PETS,
	SEED_PET_SPECIES,
	SEED_SERVICES,
	SEED_SERVICE_CATEGORIES,
	SEED_TAGS,
	SEED_VETS,
	SESSION_DEVICES
} from './seed-data.js'

const SHIFT_TEMPLATES = [
	{ startTime: '08:30', endTime: '17:30', breakStart: '12:30', breakEnd: '13:30' },
	{ startTime: '09:00', endTime: '18:00', breakStart: '13:00', breakEnd: '14:00' },
	{ startTime: '09:30', endTime: '18:30', breakStart: '13:30', breakEnd: '14:30' }
]

const ACTIVE_APPOINTMENT_STATUSES = new Set([
	AppointmentStatus.PENDING,
	AppointmentStatus.CONFIRMED,
	AppointmentStatus.COMPLETED
])

const collectReferencedUploads = () => [
	...SEED_VETS.map((vet) => vet.photoUrl),
	...SEED_PETS.map((pet) => pet.photoUrl),
	...COMPLETED_VISITS.flatMap((visit) => visit.record?.attachments ?? [])
]

const buildClinicWorkdays = (pastDaysCount = 10, futureDaysCount = 21) => {
	const todayUtc = parseDateOnly(formatLocalDate())
	const pastDays = []
	const futureDays = []
	let todayWorkday = null

	for (let offset = -pastDaysCount; offset <= futureDaysCount; offset++) {
		const candidate = new Date(todayUtc)
		candidate.setUTCDate(candidate.getUTCDate() + offset)

		// Clinic works Monday–Saturday (skip Sunday = 0)
		if (candidate.getUTCDay() === 0) continue

		if (offset < 0) {
			pastDays.push(candidate)
		} else if (offset === 0) {
			todayWorkday = candidate
		} else {
			futureDays.push(candidate)
		}
	}

	const allShiftDays = [
		...pastDays,
		...(todayWorkday ? [todayWorkday] : []),
		...futureDays
	]

	return { pastDays, todayWorkday, futureDays, allShiftDays }
}

const assertValidAppointmentSlot = ({
	vetEmail,
	date,
	startTime,
	durationMinutes,
	status,
	scheduleMap,
	vetServiceSet,
	bookedIntervalsMap,
	vetId,
	serviceId
}) => {
	if (durationMinutes % SLOT_STEP_MINUTES !== 0) {
		throw new Error(`Service duration ${durationMinutes} is not a multiple of ${SLOT_STEP_MINUTES}`)
	}

	const startMin = timeToMinutes(startTime)
	if (startMin % SLOT_STEP_MINUTES !== 0) {
		throw new Error(`Appointment startTime ${startTime} does not align with ${SLOT_STEP_MINUTES}-min grid`)
	}

	if (!vetServiceSet.has(`${vetId}:${serviceId}`)) {
		throw new Error(`Vet ${vetEmail} does not provide service ${serviceId}`)
	}

	const dateKey = `${vetId}:${date.toISOString().slice(0, 10)}`
	const schedule = scheduleMap.get(dateKey)
	if (!schedule) {
		throw new Error(`Missing schedule for vet ${vetEmail} on ${dateKey}`)
	}

	const endMin = startMin + durationMinutes
	const shiftStart = timeToMinutes(schedule.startTime)
	const shiftEnd = timeToMinutes(schedule.endTime)

	if (startMin < shiftStart || endMin > shiftEnd) {
		throw new Error(`Slot ${startTime} (${durationMinutes}m) falls outside shift for ${vetEmail} on ${dateKey}`)
	}

	if (schedule.breakStart && schedule.breakEnd) {
		const bStart = timeToMinutes(schedule.breakStart)
		const bEnd = timeToMinutes(schedule.breakEnd)
		if (intervalsOverlap(startMin, endMin, bStart, bEnd)) {
			throw new Error(`Slot ${startTime} overlaps break for ${vetEmail} on ${dateKey}`)
		}
	}

	if (ACTIVE_APPOINTMENT_STATUSES.has(status)) {
		const existing = bookedIntervalsMap.get(dateKey) ?? []
		const hasConflict = existing.some((slot) =>
			intervalsOverlap(startMin, endMin, slot.start, slot.end)
		)
		if (hasConflict) {
			throw new Error(`Overlapping active appointment slot for ${vetEmail} on ${dateKey} at ${startTime}`)
		}
		existing.push({ start: startMin, end: endMin })
		bookedIntervalsMap.set(dateKey, existing)
	}

	return minutesToTime(endMin)
}

const recalculateAllVetRatings = async (tx, vetIds) => {
	for (const vetId of vetIds) {
		const aggregation = await tx.review.aggregate({
			where: { vetId },
			_avg: { rating: true }
		})

		const avgRating = aggregation._avg.rating
			? Number(aggregation._avg.rating.toFixed(2))
			: 0

		await tx.veterinarian.update({
			where: { userId: vetId },
			data: { rating: avgRating }
		})
	}
}

const truncateAllDomainTables = async (tx) => {
	await tx.$executeRawUnsafe(`
		TRUNCATE TABLE
			"reviews",
			"medical_records",
			"appointments",
			"schedules",
			"vet_services",
			"services",
			"service_categories",
			"pets",
			"pet_species",
			"vet_tags",
			"tags",
			"veterinarians",
			"sessions",
			"users"
		RESTART IDENTITY CASCADE;
	`)
}

const seed = async ({ reset = false } = {}) => {
	const demoPassword = process.env.SEED_DEMO_PASSWORD || 'VetCare2026!'
	const passwordHash = await argon2.hash(demoPassword)

	const referencedUploads = collectReferencedUploads()
	if (reset) {
		const removedOrphans = await cleanupOrphanUploads(referencedUploads)
		if (removedOrphans > 0) {
			console.log(`🧹 Cleaned ${removedOrphans} orphan upload file(s).`)
		}
	}
	const assetStats = await ensureUploadAssets(referencedUploads)

	const { pastDays, futureDays, allShiftDays } = buildClinicWorkdays(11, 21)
	if (pastDays.length < 6 || futureDays.length < 10) {
		throw new Error('Insufficient clinic workdays generated for seed window')
	}

	const summary = await prisma.$transaction(
		async (tx) => {
			if (reset) {
				await truncateAllDomainTables(tx)
			}

			// 1. ADMIN users
			const adminUsers = []
			for (const adminDef of SEED_ADMINS) {
				const admin = await tx.user.upsert({
					where: { email: adminDef.email },
					update: {
						firstName: adminDef.firstName,
						lastName: adminDef.lastName,
						phone: adminDef.phone,
						gender: adminDef.gender,
						birthDate: parseDateOnly(adminDef.birthDate),
						passwordHash,
						role: Role.ADMIN
					},
					create: {
						email: adminDef.email,
						passwordHash,
						firstName: adminDef.firstName,
						lastName: adminDef.lastName,
						phone: adminDef.phone,
						gender: adminDef.gender,
						birthDate: parseDateOnly(adminDef.birthDate),
						role: Role.ADMIN
					}
				})
				adminUsers.push(admin)
			}

			// 2. Tags (20)
			const tagRecords = []
			for (const tagDef of SEED_TAGS) {
				const tag = await tx.tag.upsert({
					where: { name: tagDef.name },
					update: { color: tagDef.color },
					create: tagDef
				})
				tagRecords.push(tag)
			}
			const tagsByName = new Map(tagRecords.map((t) => [t.name, t]))

			// 3. Service Categories (20)
			const categoryRecords = []
			for (const catDef of SEED_SERVICE_CATEGORIES) {
				const category = await tx.serviceCategory.upsert({
					where: { name: catDef.name },
					update: { color: catDef.color },
					create: catDef
				})
				categoryRecords.push(category)
			}
			const categoriesByName = new Map(categoryRecords.map((c) => [c.name, c]))

			// 4. Pet Species (20)
			const speciesRecords = []
			for (const spDef of SEED_PET_SPECIES) {
				const species = await tx.petSpecies.upsert({
					where: { code: spDef.code },
					update: { name: spDef.name },
					create: spDef
				})
				speciesRecords.push(species)
			}
			const speciesByCode = new Map(speciesRecords.map((s) => [s.code, s]))

			// 5. Services (30, all durations multiples of 15 min)
			const servicesByCode = new Map()
			for (const svcDef of SEED_SERVICES) {
				const category = categoriesByName.get(svcDef.category)
				if (!category) {
					throw new Error(`Missing service category: ${svcDef.category}`)
				}

				const existing = await tx.service.findFirst({
					where: { title: { equals: svcDef.title, mode: 'insensitive' } }
				})

				const payload = {
					title: svcDef.title,
					description: svcDef.description,
					price: svcDef.price,
					durationMinutes: svcDef.durationMinutes,
					categoryId: category.id
				}

				const service = existing
					? await tx.service.update({ where: { id: existing.id }, data: payload })
					: await tx.service.create({ data: payload })

				servicesByCode.set(svcDef.code, service)
			}

			// 6. Veterinarians (20) + VetTag + VetService + Schedules (past, current, future weeks)
			const vetUsers = []
			const scheduleMap = new Map()
			const vetServiceSet = new Set()

			for (let vetIdx = 0; vetIdx < SEED_VETS.length; vetIdx++) {
				const vetDef = SEED_VETS[vetIdx]
				const user = await tx.user.upsert({
					where: { email: vetDef.email },
					update: {
						firstName: vetDef.firstName,
						lastName: vetDef.lastName,
						phone: vetDef.phone,
						gender: vetDef.gender,
						birthDate: parseDateOnly(vetDef.birthDate),
						passwordHash,
						role: Role.VET
					},
					create: {
						email: vetDef.email,
						passwordHash,
						firstName: vetDef.firstName,
						lastName: vetDef.lastName,
						phone: vetDef.phone,
						gender: vetDef.gender,
						birthDate: parseDateOnly(vetDef.birthDate),
						role: Role.VET
					}
				})
				vetUsers.push(user)

				await tx.veterinarian.upsert({
					where: { userId: user.id },
					update: {
						specialization: vetDef.specialization,
						hireDate: parseDateOnly(vetDef.hireDate),
						bio: vetDef.bio,
						photoUrl: vetDef.photoUrl
					},
					create: {
						userId: user.id,
						specialization: vetDef.specialization,
						hireDate: parseDateOnly(vetDef.hireDate),
						bio: vetDef.bio,
						photoUrl: vetDef.photoUrl,
						rating: 0
					}
				})

				const tagIds = vetDef.tagNames.map((tagName) => {
					const tag = tagsByName.get(tagName)
					if (!tag) throw new Error(`Unknown tag "${tagName}" for vet ${vetDef.email}`)
					return tag.id
				})

				await tx.vetTag.createMany({
					data: tagIds.map((tagId) => ({ vetId: user.id, tagId })),
					skipDuplicates: true
				})

				const serviceIds = vetDef.serviceCodes.map((code) => {
					const svc = servicesByCode.get(code)
					if (!svc) throw new Error(`Unknown service code "${code}" for vet ${vetDef.email}`)
					vetServiceSet.add(`${user.id}:${svc.id}`)
					return svc.id
				})

				await tx.vetService.createMany({
					data: serviceIds.map((serviceId) => ({ vetId: user.id, serviceId })),
					skipDuplicates: true
				})

				const shiftTemplate = SHIFT_TEMPLATES[vetIdx % SHIFT_TEMPLATES.length]
				for (const shiftDate of allShiftDays) {
					const schedule = await tx.schedule.upsert({
						where: {
							vetId_date: {
								vetId: user.id,
								date: shiftDate
							}
						},
						update: shiftTemplate,
						create: {
							vetId: user.id,
							date: shiftDate,
							...shiftTemplate
						}
					})
					scheduleMap.set(`${user.id}:${shiftDate.toISOString().slice(0, 10)}`, schedule)
				}
			}

			// 7. Clients (24)
			const clientUsers = []
			for (const clientDef of SEED_CLIENTS) {
				const client = await tx.user.upsert({
					where: { email: clientDef.email },
					update: {
						firstName: clientDef.firstName,
						lastName: clientDef.lastName,
						phone: clientDef.phone,
						gender: clientDef.gender,
						birthDate: parseDateOnly(clientDef.birthDate),
						passwordHash,
						role: Role.CLIENT
					},
					create: {
						email: clientDef.email,
						passwordHash,
						firstName: clientDef.firstName,
						lastName: clientDef.lastName,
						phone: clientDef.phone,
						gender: clientDef.gender,
						birthDate: parseDateOnly(clientDef.birthDate),
						role: Role.CLIENT
					}
				})
				clientUsers.push(client)
			}

			// 8. Pets (32)
			const petRecords = []
			for (const petDef of SEED_PETS) {
				const owner = clientUsers[petDef.ownerIndex]
				const species = speciesByCode.get(petDef.speciesCode)
				if (!owner || !species) {
					throw new Error(`Invalid owner or species for pet ${petDef.name}`)
				}

				const petPayload = {
					ownerId: owner.id,
					name: petDef.name,
					speciesId: species.id,
					breed: petDef.breed,
					gender: petDef.gender,
					birthDate: parseDateOnly(petDef.birthDate),
					weight: petDef.weight,
					photoUrl: petDef.photoUrl,
					additionalData: petDef.additionalData
				}

				const pet = await tx.pet.upsert({
					where: { microchipNumber: petDef.microchipNumber },
					update: petPayload,
					create: {
						...petPayload,
						microchipNumber: petDef.microchipNumber
					}
				})
				petRecords.push(pet)
			}

			// 9. Completed Appointments (26) + Medical Records (26) + Reviews (24)
			const bookedIntervalsMap = new Map()
			const recentPastDays = pastDays.slice(-6)

			const upsertAppointment = async ({ vetIdx, petIdx, serviceCode, date, startTime, status, notes }) => {
				const vetUser = vetUsers[vetIdx]
				const pet = petRecords[petIdx]
				const service = servicesByCode.get(serviceCode)

				if (!vetUser || !pet || !service) {
					throw new Error(`Invalid appointment reference (vet=${vetIdx}, pet=${petIdx}, service=${serviceCode})`)
				}

				const endTime = assertValidAppointmentSlot({
					vetEmail: vetUser.email,
					date,
					startTime,
					durationMinutes: service.durationMinutes,
					status,
					scheduleMap,
					vetServiceSet,
					bookedIntervalsMap,
					vetId: vetUser.id,
					serviceId: service.id
				})

				const existing = await tx.appointment.findFirst({
					where: {
						vetId: vetUser.id,
						petId: pet.id,
						date,
						startTime
					}
				})

				if (existing) {
					return await tx.appointment.update({
						where: { id: existing.id },
						data: {
							serviceId: service.id,
							endTime,
							status,
							notes
						}
					})
				}

				return await tx.appointment.create({
					data: {
						petId: pet.id,
						vetId: vetUser.id,
						serviceId: service.id,
						date,
						startTime,
						endTime,
						status,
						notes
					}
				})
			}

			for (const visit of COMPLETED_VISITS) {
				const date = recentPastDays[visit.pastDaySlot]
				const appointment = await upsertAppointment({
					vetIdx: visit.vetIndex,
					petIdx: visit.petIndex,
					serviceCode: visit.serviceCode,
					date,
					startTime: visit.startTime,
					status: AppointmentStatus.COMPLETED,
					notes: visit.notes
				})

				const recordPayload = {
					petId: appointment.petId,
					vetId: appointment.vetId,
					anamnesis: visit.record.anamnesis,
					diagnosis: visit.record.diagnosis,
					treatmentPlan: visit.record.treatmentPlan,
					prescription: visit.record.prescription,
					attachments: visit.record.attachments
				}

				await tx.medicalRecord.upsert({
					where: { appointmentId: appointment.id },
					update: recordPayload,
					create: {
						appointmentId: appointment.id,
						...recordPayload
					}
				})

				if (visit.review) {
					const petDef = SEED_PETS[visit.petIndex]
					const reviewer = clientUsers[petDef.ownerIndex]

					await tx.review.upsert({
						where: {
							userId_vetId: {
								userId: reviewer.id,
								vetId: appointment.vetId
							}
						},
						update: {
							rating: visit.review.rating,
							title: visit.review.title,
							comment: visit.review.comment,
							serviceIds: [appointment.serviceId]
						},
						create: {
							userId: reviewer.id,
							vetId: appointment.vetId,
							rating: visit.review.rating,
							title: visit.review.title,
							comment: visit.review.comment,
							serviceIds: [appointment.serviceId]
						}
					})
				}
			}

			// 10. Extra Appointments (10 CONFIRMED + 10 PENDING + 6 CANCELLED = 26)
			for (const apptDef of EXTRA_APPOINTMENTS) {
				const datePool = apptDef.dayType === 'past' ? recentPastDays : futureDays
				const date = datePool[apptDef.daySlot]
				if (!date) {
					throw new Error(`Invalid daySlot ${apptDef.daySlot} for ${apptDef.dayType}`)
				}

				await upsertAppointment({
					vetIdx: apptDef.vetIndex,
					petIdx: apptDef.petIndex,
					serviceCode: apptDef.serviceCode,
					date,
					startTime: apptDef.startTime,
					status: apptDef.status,
					notes: apptDef.notes
				})
			}

			// 11. Recalculate Veterinarian.rating from actual Review averages
			await recalculateAllVetRatings(
				tx,
				vetUsers.map((u) => u.id)
			)

			// 12. Active User Sessions (24) with SHA-256 hashed refresh tokens
			const sessionTargets = [
				...adminUsers,
				...vetUsers.slice(0, 10),
				...clientUsers.slice(0, 12)
			]
			const sessionTtlDays = Math.max(REFRESH_TOKEN_DAYS, 180)
			const expiresAt = dayjs().add(sessionTtlDays, 'day').toDate()

			for (let idx = 0; idx < sessionTargets.length; idx++) {
				const targetUser = sessionTargets[idx]
				const device = SESSION_DEVICES[idx % SESSION_DEVICES.length]

				const existingSession = await tx.session.findFirst({
					where: {
						userId: targetUser.id,
						device
					}
				})

				if (existingSession) {
					await tx.session.update({
						where: { id: existingSession.id },
						data: { expiresAt }
					})
				} else {
					const rawOpaqueRefreshToken = crypto.randomBytes(48).toString('base64url')
					await tx.session.create({
						data: {
							userId: targetUser.id,
							token: hashToken(rawOpaqueRefreshToken),
							device,
							expiresAt
						}
					})
				}
			}

			return {
				users: await tx.user.count(),
				sessions: await tx.session.count(),
				veterinarians: await tx.veterinarian.count(),
				tags: await tx.tag.count(),
				vetTags: await tx.vetTag.count(),
				petSpecies: await tx.petSpecies.count(),
				pets: await tx.pet.count(),
				serviceCategories: await tx.serviceCategory.count(),
				services: await tx.service.count(),
				vetServices: await tx.vetService.count(),
				schedules: await tx.schedule.count(),
				appointments: await tx.appointment.count(),
				medicalRecords: await tx.medicalRecord.count(),
				reviews: await tx.review.count()
			}
		},
		{
			maxWait: 15000,
			timeout: 60000
		}
	)

	console.log(
		`✅ VetCare seed completed (reset=${reset}, referencedUploads=${assetStats.totalReferenced}, fallbackCreated=${assetStats.createdFallbackCount}):`,
		summary
	)

	return summary
}

const isDirectExecution =
	Boolean(process.argv[1]) && import.meta.filename === path.resolve(process.argv[1])

if (isDirectExecution) {
	const shouldReset =
		process.argv.includes('--reset') ||
		String(process.env.SEED_RESET || '').toLowerCase() === 'true'

	seed({ reset: shouldReset })
		.catch((error) => {
			console.error('❌ Database seed failed:', error)
			process.exit(1)
		})
		.finally(async () => {
			await prisma.$disconnect()
		})
}

export { seed }
