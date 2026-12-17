const userBasicSelect = {
	id: true,
	firstName: true,
	lastName: true
}

const vetPublicUserSelect = {
	...userBasicSelect,
	gender: true,
	createdAt: true
}

const ownerContactSelect = {
	...userBasicSelect,
	email: true,
	phone: true
}

const vetBasicSelect = {
	userId: true,
	specialization: true,
	photoUrl: true,
	user: {
		select: userBasicSelect
	}
}

const serviceCategorySelect = {
	id: true,
	name: true,
	color: true
}

const serviceBasicSelect = {
	id: true,
	title: true,
	price: true,
	durationMinutes: true,
	categoryId: true,
	category: {
		select: serviceCategorySelect
	}
}

const petBasicSelect = {
	id: true,
	name: true,
	species: true,
	breed: true,
	photoUrl: true,
	ownerId: true,
	owner: {
		select: ownerContactSelect
	}
}

const userProfileSelect = {
	...ownerContactSelect,
	gender: true,
	birthDate: true,
	role: true,
	createdAt: true,
	updatedAt: true,
	veterinarian: {
		select: {
			specialization: true,
			rating: true,
			photoUrl: true
		}
	}
}

export {
	userBasicSelect,
	vetPublicUserSelect,
	ownerContactSelect,
	userProfileSelect,
	vetBasicSelect,
	serviceCategorySelect,
	serviceBasicSelect,
	petBasicSelect
}
