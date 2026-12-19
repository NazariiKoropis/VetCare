import 'dotenv/config'
import path from 'node:path'
import argon2 from 'argon2'
import { Gender, Role } from '@prisma/client'
import { prisma } from '#configs/prisma.js'
import { formatLocalDate, parseDateOnly } from '#utils/date-time.js'

const SEED_TAGS = [
	{ name: 'Therapy', color: '#3B82F6' },
	{ name: 'Surgery', color: '#EF4444' },
	{ name: 'Dermatology', color: '#10B981' },
	{ name: 'Cardiology', color: '#EC4899' },
	{ name: 'Dentistry', color: '#F59E0B' },
	{ name: 'Diagnostics', color: '#8B5CF6' }
]

const SEED_SERVICE_CATEGORIES = [
	{ name: 'Consultation', color: '#1E3F35' },
	{ name: 'Vaccination', color: '#2F6F5E' },
	{ name: 'Diagnostics', color: '#C87D55' },
	{ name: 'Dentistry', color: '#3B6E8C' },
	{ name: 'Surgery', color: '#B85C38' }
]

const SEED_PET_SPECIES = [
	{ code: 'cat', name: 'Кіт' },
	{ code: 'dog', name: 'Собака' },
	{ code: 'rabbit', name: 'Кролик' },
	{ code: 'bird', name: 'Птах' },
	{ code: 'hamster', name: 'Хомʼяк' },
	{ code: 'guinea-pig', name: 'Морська свинка' },
	{ code: 'ferret', name: 'Тхір' },
	{ code: 'turtle', name: 'Черепаха' },
	{ code: 'reptile', name: 'Рептилія' },
	{ code: 'fish', name: 'Риба' },
	{ code: 'other', name: 'Інше' }
]

const SEED_PETS = [
	{
		name: 'Міло',
		speciesCode: 'cat',
		breed: 'Британська короткошерста',
		gender: Gender.MALE,
		birthDate: new Date('2022-05-14T00:00:00.000Z'),
		weight: 4.8,
		microchipNumber: '981020000000001',
		additionalData: 'Спокійний під час огляду.'
	},
	{
		name: 'Рекс',
		speciesCode: 'dog',
		breed: 'Золотистий ретривер',
		gender: Gender.MALE,
		birthDate: new Date('2021-08-03T00:00:00.000Z'),
		weight: 31.5,
		microchipNumber: '981020000000002',
		additionalData: 'Любить ласощі після вакцинації.'
	}
]

const SEED_SERVICES = [
	{
		title: 'General Veterinary Consultation',
		description: 'Comprehensive physical examination, anamnesis, and care recommendations.',
		price: '500.00',
		durationMinutes: 30,
		category: 'Consultation'
	},
	{
		title: 'Annual Vaccination Complex',
		description: 'Pre-vaccination checkup and administration of core annual vaccine.',
		price: '850.00',
		durationMinutes: 30,
		category: 'Vaccination'
	},
	{
		title: 'Abdominal Ultrasound (FAST)',
		description: 'Diagnostic ultrasound examination of abdominal organs.',
		price: '950.00',
		durationMinutes: 45,
		category: 'Diagnostics'
	},
	{
		title: 'Ultrasonic Dental Cleaning',
		description: 'Tartar removal, polishing, and oral cavity sanitation.',
		price: '1600.00',
		durationMinutes: 60,
		category: 'Dentistry'
	},
	{
		title: 'Dermatological Consultation & Scraping',
		description: 'Skin and coat examination with microscopic cytology.',
		price: '700.00',
		durationMinutes: 30,
		category: 'Consultation'
	},
	{
		title: 'Minor Soft Tissue Surgery',
		description: 'Outpatient surgical procedure including postoperative care instructions.',
		price: '2400.00',
		durationMinutes: 60,
		category: 'Surgery'
	}
]

const SEED_VETS = [
	{
		email: 'vet.therapist@vetcare.com',
		firstName: 'Olena',
		lastName: 'Kovalenko',
		phone: '+380671112233',
		gender: Gender.FEMALE,
		birthDate: new Date('1989-04-15T00:00:00.000Z'),
		specialization: 'Chief Therapist & Dermatologist',
		hireDate: new Date('2019-03-01T00:00:00.000Z'),
		bio: 'Specializes in internal medicine, preventive care, and dermatology for cats and dogs.',
		tagNames: ['Therapy', 'Dermatology', 'Diagnostics'],
		serviceTitles: [
			'General Veterinary Consultation',
			'Annual Vaccination Complex',
			'Dermatological Consultation & Scraping',
			'Abdominal Ultrasound (FAST)'
		]
	},
	{
		email: 'vet.surgeon@vetcare.com',
		firstName: 'Andrii',
		lastName: 'Shevchenko',
		phone: '+380672223344',
		gender: Gender.MALE,
		birthDate: new Date('1985-09-22T00:00:00.000Z'),
		specialization: 'Veterinary Surgeon & Diagnostician',
		hireDate: new Date('2017-06-12T00:00:00.000Z'),
		bio: 'Performs soft tissue surgeries and diagnostic ultrasound examinations.',
		tagNames: ['Surgery', 'Diagnostics', 'Cardiology'],
		serviceTitles: [
			'General Veterinary Consultation',
			'Abdominal Ultrasound (FAST)',
			'Minor Soft Tissue Surgery'
		]
	},
	{
		email: 'vet.dentist@vetcare.com',
		firstName: 'Iryna',
		lastName: 'Bondarenko',
		phone: '+380673334455',
		gender: Gender.FEMALE,
		birthDate: new Date('1992-11-08T00:00:00.000Z'),
		specialization: 'Veterinary Dentist & Therapist',
		hireDate: new Date('2021-02-15T00:00:00.000Z'),
		bio: 'Focused on veterinary dentistry, oral hygiene, and routine preventive checkups.',
		tagNames: ['Dentistry', 'Therapy'],
		serviceTitles: [
			'General Veterinary Consultation',
			'Annual Vaccination Complex',
			'Ultrasonic Dental Cleaning'
		]
	}
]

const buildUpcomingClinicDates = (daysAhead = 14) => {
	const todayUtcMidnight = parseDateOnly(formatLocalDate())
	const dates = []

	for (let offset = 0; offset < daysAhead; offset++) {
		const candidate = new Date(todayUtcMidnight)
		candidate.setUTCDate(candidate.getUTCDate() + offset)

		// Skip Sundays (0) for default clinic schedule template
		if (candidate.getUTCDay() !== 0) {
			dates.push(candidate)
		}
	}

	return dates
}

const seed = async () => {
	const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@vetcare.com').trim().toLowerCase()
	const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin123!'
	const vetPassword = process.env.SEED_VET_PASSWORD || 'VetPass123!'
	const clientEmail = (process.env.SEED_CLIENT_EMAIL || 'client@vetcare.com').trim().toLowerCase()
	const clientPassword = process.env.SEED_CLIENT_PASSWORD || 'Client123!'

	const [adminPasswordHash, vetPasswordHash, clientPasswordHash] = await Promise.all([
		argon2.hash(adminPassword),
		argon2.hash(vetPassword),
		argon2.hash(clientPassword)
	])

	// 1. First ADMIN user (idempotent upsert)
	await prisma.user.upsert({
		where: { email: adminEmail },
		update: {
			role: Role.ADMIN
		},
		create: {
			email: adminEmail,
			passwordHash: adminPasswordHash,
			firstName: process.env.SEED_ADMIN_FIRST_NAME || 'System',
			lastName: process.env.SEED_ADMIN_LAST_NAME || 'Administrator',
			phone: '+380500000001',
			gender: Gender.OTHER,
			role: Role.ADMIN
		}
	})

	// 2. Base Tags (idempotent upsert by unique name)
	const tagRecords = await Promise.all(
		SEED_TAGS.map((tag) =>
			prisma.tag.upsert({
				where: { name: tag.name },
				update: { color: tag.color },
				create: tag
			})
		)
	)
	const tagsByName = new Map(tagRecords.map((t) => [t.name, t]))

	// 2b. Base Service Categories (idempotent upsert by unique name)
	const categoryRecords = await Promise.all(
		SEED_SERVICE_CATEGORIES.map((cat) =>
			prisma.serviceCategory.upsert({
				where: { name: cat.name },
				update: { color: cat.color },
				create: cat
			})
		)
	)
	const categoriesByName = new Map(categoryRecords.map((c) => [c.name.toLowerCase(), c]))

	// 2c. Base Pet Species (idempotent upsert by unique code)
	const petSpeciesRecords = await Promise.all(
		SEED_PET_SPECIES.map((item) =>
			prisma.petSpecies.upsert({
				where: { code: item.code },
				update: { name: item.name },
				create: item
			})
		)
	)
	const petSpeciesByCode = new Map(petSpeciesRecords.map((s) => [s.code, s]))

	// 3. Base Services (idempotent check by case-insensitive title)
	const serviceRecords = []
	for (const svc of SEED_SERVICES) {
		const matchedCategory = categoriesByName.get(svc.category.toLowerCase())
		if (!matchedCategory) {
			throw new Error(`Seed service category "${svc.category}" not found in SEED_SERVICE_CATEGORIES`)
		}

		const servicePayload = {
			title: svc.title,
			description: svc.description,
			price: svc.price,
			durationMinutes: svc.durationMinutes,
			categoryId: matchedCategory.id
		}

		const existing = await prisma.service.findFirst({
			where: {
				title: { equals: svc.title, mode: 'insensitive' }
			}
		})

		const record = existing
			? await prisma.service.update({
					where: { id: existing.id },
					data: {
						description: servicePayload.description,
						price: servicePayload.price,
						durationMinutes: servicePayload.durationMinutes,
						categoryId: servicePayload.categoryId
					}
				})
			: await prisma.service.create({ data: servicePayload })

		serviceRecords.push(record)
	}
	const servicesByTitle = new Map(serviceRecords.map((s) => [s.title, s]))

	// 4. Test Veterinarians + Tags + Services + Upcoming Schedules
	const upcomingDates = buildUpcomingClinicDates(14)

	for (const vetDef of SEED_VETS) {
		const user = await prisma.user.upsert({
			where: { email: vetDef.email },
			update: {
				role: Role.VET
			},
			create: {
				email: vetDef.email,
				passwordHash: vetPasswordHash,
				firstName: vetDef.firstName,
				lastName: vetDef.lastName,
				phone: vetDef.phone,
				gender: vetDef.gender,
				birthDate: vetDef.birthDate,
				role: Role.VET
			}
		})

		await prisma.veterinarian.upsert({
			where: { userId: user.id },
			update: {
				specialization: vetDef.specialization,
				hireDate: vetDef.hireDate,
				bio: vetDef.bio
			},
			create: {
				userId: user.id,
				specialization: vetDef.specialization,
				hireDate: vetDef.hireDate,
				bio: vetDef.bio
			}
		})

		const vetTagIds = vetDef.tagNames.map((name) => tagsByName.get(name)?.id).filter(Boolean)
		if (vetTagIds.length > 0) {
			await prisma.vetTag.createMany({
				data: vetTagIds.map((tagId) => ({ vetId: user.id, tagId })),
				skipDuplicates: true
			})
		}

		const vetServiceIds = vetDef.serviceTitles
			.map((title) => servicesByTitle.get(title)?.id)
			.filter(Boolean)
		if (vetServiceIds.length > 0) {
			await prisma.vetService.createMany({
				data: vetServiceIds.map((serviceId) => ({ vetId: user.id, serviceId })),
				skipDuplicates: true
			})
		}

		for (const shiftDate of upcomingDates) {
			await prisma.schedule.upsert({
				where: {
					vetId_date: {
						vetId: user.id,
						date: shiftDate
					}
				},
				update: {},
				create: {
					vetId: user.id,
					date: shiftDate,
					startTime: '09:00',
					endTime: '18:00',
					breakStart: '13:00',
					breakEnd: '14:00'
				}
			})
		}
	}

	// 5. Sample CLIENT user and pets (idempotent upsert by email and microchipNumber)
	const clientUser = await prisma.user.upsert({
		where: { email: clientEmail },
		update: {
			role: Role.CLIENT
		},
		create: {
			email: clientEmail,
			passwordHash: clientPasswordHash,
			firstName: process.env.SEED_CLIENT_FIRST_NAME || 'Олена',
			lastName: process.env.SEED_CLIENT_LAST_NAME || 'Мельник',
			phone: '+380679990001',
			gender: Gender.FEMALE,
			role: Role.CLIENT
		}
	})

	for (const petDef of SEED_PETS) {
		const matchedSpecies = petSpeciesByCode.get(petDef.speciesCode)
		if (!matchedSpecies) {
			throw new Error(`Seed pet species "${petDef.speciesCode}" not found in SEED_PET_SPECIES`)
		}

		await prisma.pet.upsert({
			where: { microchipNumber: petDef.microchipNumber },
			update: {
				name: petDef.name,
				speciesId: matchedSpecies.id,
				breed: petDef.breed,
				gender: petDef.gender,
				birthDate: petDef.birthDate,
				weight: petDef.weight,
				additionalData: petDef.additionalData
			},
			create: {
				ownerId: clientUser.id,
				name: petDef.name,
				speciesId: matchedSpecies.id,
				breed: petDef.breed,
				gender: petDef.gender,
				birthDate: petDef.birthDate,
				weight: petDef.weight,
				microchipNumber: petDef.microchipNumber,
				additionalData: petDef.additionalData
			}
		})
	}

	console.log(
		`✅ Seed completed: 1 ADMIN (${adminEmail}), 1 CLIENT (${clientEmail}), ${tagRecords.length} tags, ${categoryRecords.length} service categories, ${petSpeciesRecords.length} pet species, ${SEED_PETS.length} pets, ${serviceRecords.length} services, ${SEED_VETS.length} vets (${upcomingDates.length} upcoming shifts each).`
	)
}

const isDirectExecution =
	Boolean(process.argv[1]) && import.meta.filename === path.resolve(process.argv[1])

if (isDirectExecution) {
	seed()
		.catch((error) => {
			console.error('❌ Database seed failed:', error)
			process.exit(1)
		})
		.finally(async () => {
			await prisma.$disconnect()
		})
}

export { seed }
