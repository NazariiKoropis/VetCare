// Constants, config & utils
import { ROUTES } from '@constants/routes.js'

// Components
import AboutHero from '@pages/public/about/sections/AboutHero.jsx'
import ClinicPrinciples from '@pages/public/about/sections/ClinicPrinciples.jsx'
import ClinicStats from '@pages/public/about/sections/ClinicStats.jsx'
import ClinicWorkflow from '@pages/public/about/sections/ClinicWorkflow.jsx'
import LocationSection from '@shared/LocationSection.jsx'

function AboutUs() {
	return (
		<>
			<AboutHero />
			<ClinicStats />
			<ClinicPrinciples />
			<ClinicWorkflow />
			<LocationSection
				showAboutButton={false}
				showEmail
				primaryActionTo={ROUTES.CLIENT.BOOKING}
				primaryActionLabel="Записатися на прийом"
				className="bg-page"
			/>
		</>
	)
}

export default AboutUs
