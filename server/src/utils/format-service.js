const formatService = (service) => ({
	...service,
	price: Number(service.price)
})

export { formatService }
