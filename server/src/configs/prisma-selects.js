const userBasicSelect = {
	id: true,
	firstName: true,
	lastName: true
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

const serviceBasicSelect = {
	id: true,
	title: true,
	price: true,
	durationMinutes: true,
	category: true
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

export { userBasicSelect, ownerContactSelect, vetBasicSelect, serviceBasicSelect, petBasicSelect }
