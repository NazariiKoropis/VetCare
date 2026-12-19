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

const petSpeciesSelect = {
	id: true,
	code: true,
	name: true
}

const petBasicSelect = {
	id: true,
	name: true,
	speciesId: true,
	species: {
		select: petSpeciesSelect
	},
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
	petSpeciesSelect,
	petBasicSelect
}
