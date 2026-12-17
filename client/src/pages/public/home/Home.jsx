// Components
import LocationSection from '@shared/LocationSection.jsx'
import Hero from '@pages/public/home/sections/Hero.jsx'
import HowItWorks from '@pages/public/home/sections/HowItWorks.jsx'
import OurTeam from '@pages/public/home/sections/OurTeam.jsx'
import PopularServices from '@pages/public/home/sections/PopularServices.jsx'

function Home() {
	return (
		<>
			<Hero />
			<LocationSection />
			<PopularServices />
			<OurTeam />
			<HowItWorks />
		</>
	)
}

export default Home
