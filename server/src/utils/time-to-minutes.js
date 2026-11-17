const timeToMinutes = (timeStr) => {
	const [hours, minutes] = timeStr.split(':').map(Number)
	return hours * 60 + minutes
}

export { timeToMinutes }
