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

export { userBasicSelect, ownerContactSelect }
