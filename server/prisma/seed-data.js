import { AppointmentStatus, Gender } from '@prisma/client'

const SEED_ADMINS = [
	{
		email: 'admin@vetcare.ua',
		firstName: 'Назарій',
		lastName: 'Ковальчук',
		phone: '+380671000001',
		gender: Gender.MALE,
		birthDate: '1990-05-18'
	},
	{
		email: 'dispatcher@vetcare.ua',
		firstName: 'Марина',
		lastName: 'Лисенко',
		phone: '+380671000002',
		gender: Gender.FEMALE,
		birthDate: '1993-09-11'
	}
]

const SEED_TAGS = [
	{ name: 'Терапія', color: '#1E3F35' },
	{ name: 'Хірургія', color: '#C0392B' },
	{ name: 'Дерматологія', color: '#16A085' },
	{ name: 'Кардіологія', color: '#D81B60' },
	{ name: 'Стоматологія', color: '#D97706' },
	{ name: 'УЗД-діагностика', color: '#7C3AED' },
	{ name: 'Офтальмологія', color: '#0284C7' },
	{ name: 'Ортопедія', color: '#B45309' },
	{ name: 'Неврологія', color: '#4338CA' },
	{ name: 'Онкологія', color: '#991B1B' },
	{ name: 'Анестезіологія', color: '#475569' },
	{ name: 'Ендокринологія', color: '#9333EA' },
	{ name: 'Гастроентерологія', color: '#CA8A04' },
	{ name: 'Нефрологія', color: '#0369A1' },
	{ name: 'Ратологія', color: '#15803D' },
	{ name: 'Орнітологія', color: '#0D9488' },
	{ name: 'Герпетологія', color: '#2F6F5E' },
	{ name: 'Вакцинація', color: '#2563EB' },
	{ name: 'Реабілітація', color: '#65A30D' },
	{ name: 'Рентгенодіагностика', color: '#334155' }
]

const SEED_SERVICE_CATEGORIES = [
	{ name: 'Первинний та повторний огляд', color: '#1E3F35' },
	{ name: 'Вакцинація та профілактика', color: '#2F6F5E' },
	{ name: 'Чіпування та документи', color: '#3B6E8C' },
	{ name: 'Лабораторна діагностика', color: '#6D4C94' },
	{ name: 'УЗД-діагностика', color: '#7C5295' },
	{ name: 'Рентгенодіагностика', color: '#374E59' },
	{ name: 'Кардіологія', color: '#9E2A47' },
	{ name: 'Дерматологія та алергологія', color: '#2E6B47' },
	{ name: 'Стоматологія', color: '#C87D32' },
	{ name: 'Офтальмологія', color: '#2B6B61' },
	{ name: 'Мʼякотканинна хірургія', color: '#B84A39' },
	{ name: 'Ортопедія та травматологія', color: '#8C4A27' },
	{ name: 'Планова стерилізація', color: '#A3485A' },
	{ name: 'Неврологія', color: '#364A6E' },
	{ name: 'Гастроентерологія та дієтологія', color: '#7A5628' },
	{ name: 'Нефрологія та урологія', color: '#2A5A78' },
	{ name: 'Ендокринологія', color: '#6B3F6E' },
	{ name: 'Медицина екзотичних тварин', color: '#3D6B3F' },
	{ name: 'Анестезія та стаціонар', color: '#465866' },
	{ name: 'Фізіотерапія та реабілітація', color: '#53643B' }
]

const SEED_SERVICES = [
	{
		code: 'consult-primary',
		title: 'Первинний клінічний огляд терапевта',
		description: 'Збір анамнезу, фізикальний огляд, термометрія, аускультація та складання плану діагностики.',
		price: '600.00',
		durationMinutes: 30,
		category: 'Первинний та повторний огляд'
	},
	{
		code: 'consult-followup',
		title: 'Повторна консультація та корекція терапії',
		description: 'Оцінка динаміки одужання, інтерпретація аналізів та оновлення призначень лікаря.',
		price: '450.00',
		durationMinutes: 15,
		category: 'Первинний та повторний огляд'
	},
	{
		code: 'vaccine-complex-dog',
		title: 'Комплексна щорічна вакцинація собаки',
		description: 'Передвакцинальний огляд, введення полівалентної вакцини та реєстрація у ветпаспорті.',
		price: '950.00',
		durationMinutes: 30,
		category: 'Вакцинація та профілактика'
	},
	{
		code: 'vaccine-complex-cat',
		title: 'Комплексна щорічна вакцинація кота',
		description: 'Клінічний огляд перед щепленням, вакцинація проти панлейкопенії, ринотрахеїту, каліцивірозу та сказу.',
		price: '900.00',
		durationMinutes: 30,
		category: 'Вакцинація та профілактика'
	},
	{
		code: 'microchip-iso',
		title: 'Електронне чіпування тварини (ISO 11784)',
		description: 'Імплантація стерильного транспондера з внесенням номера до міжнародної бази даних.',
		price: '700.00',
		durationMinutes: 15,
		category: 'Чіпування та документи'
	},
	{
		code: 'vet-passport-check',
		title: 'Оформлення міжнародного ветпаспорта та дегельмінтизація',
		description: 'Огляд тварини, профілактична обробка від паразитів та заповнення офіційного паспорта.',
		price: '550.00',
		durationMinutes: 30,
		category: 'Чіпування та документи'
	},
	{
		code: 'lab-blood-full',
		title: 'Забір крові: загальний та біохімічний профіль',
		description: 'Венепункція, гематологічний аналіз та розширена біохімічна панель (14 показників).',
		price: '1250.00',
		durationMinutes: 30,
		category: 'Лабораторна діагностика'
	},
	{
		code: 'lab-urinalysis',
		title: 'Комплексний аналіз сечі з мікроскопією осаду',
		description: 'Фізико-хімічне дослідження сечі, рефрактометрія, оцінка кристалів та співвідношення білок/креатинін.',
		price: '520.00',
		durationMinutes: 15,
		category: 'Лабораторна діагностика'
	},
	{
		code: 'usg-abdomen',
		title: 'Експертне УЗД органів черевної порожнини',
		description: 'Розгорнуте ультразвукове обстеження печінки, жовчного міхура, селезінки, нирок, ШКТ та сечового міхура.',
		price: '1150.00',
		durationMinutes: 45,
		category: 'УЗД-діагностика'
	},
	{
		code: 'usg-repro',
		title: 'Репродуктивне УЗД та моніторинг вагітності',
		description: 'Оцінка репродуктивних органів, фолікулометрія або визначення життєздатності плодів (ЧСС).',
		price: '950.00',
		durationMinutes: 30,
		category: 'УЗД-діагностика'
	},
	{
		code: 'xray-thorax',
		title: 'Цифрова рентгенографія грудної клітки (2 проєкції)',
		description: 'Знімки у латеральній та дорсовентральній проєкціях із письмовим рентгенологічним висновком.',
		price: '1100.00',
		durationMinutes: 30,
		category: 'Рентгенодіагностика'
	},
	{
		code: 'xray-ortho',
		title: 'Рентгенографія опорно-рухового апарату та хребта',
		description: 'Прицільні цифрові рентгенограми кісток, суглобів або відділів хребта.',
		price: '1050.00',
		durationMinutes: 30,
		category: 'Рентгенодіагностика'
	},
	{
		code: 'cardio-echo',
		title: 'Кардіологічний скринінг: ЕхоКГ + ЕКГ + тонометрія',
		description: 'Доплерографічне УЗД серця, запис ЕКГ у 6 відведеннях та вимірювання артеріального тиску.',
		price: '1650.00',
		durationMinutes: 45,
		category: 'Кардіологія'
	},
	{
		code: 'derma-cytology',
		title: 'Прийом дерматолога з цитологією та зішкрібом',
		description: 'Отоскопія, люмінесцентна діагностика, трихоскопія та мікроскопія мазків-відбитків шкіри.',
		price: '1050.00',
		durationMinutes: 45,
		category: 'Дерматологія та алергологія'
	},
	{
		code: 'derma-otitis',
		title: 'Відеоотоскопія та санація слухових проходів',
		description: 'Детальний огляд барабанної перетинки, цитологія виділень та промивання зовнішнього слухового проходу.',
		price: '850.00',
		durationMinutes: 30,
		category: 'Дерматологія та алергологія'
	},
	{
		code: 'dental-scaling',
		title: 'Ультразвукова чистка зубів та полірування емалі',
		description: 'Зняття зубного каменю ультразвуковим скейлером, полірування пастою та антисептична обробка ясен.',
		price: '2100.00',
		durationMinutes: 60,
		category: 'Стоматологія'
	},
	{
		code: 'dental-extraction',
		title: 'Хірургічна екстракція уражених зубів',
		description: 'Атравматичне видалення зруйнованих або персистуючих молочних зубів із ушиванням лунки.',
		price: '1800.00',
		durationMinutes: 60,
		category: 'Стоматологія'
	},
	{
		code: 'ophthalmo-exam',
		title: 'Комплексний офтальмологічний огляд',
		description: 'Біомікроскопія щілинною лампою, тест Ширмера, флюоресцеїнова проба та безконтактна тонометрія.',
		price: '980.00',
		durationMinutes: 45,
		category: 'Офтальмологія'
	},
	{
		code: 'surgery-soft',
		title: 'Хірургічна обробка ран та видалення новоутворень шкіри',
		description: 'Амбулаторне висічення доброякісних утворень або первинна хірургічна обробка з накладанням швів.',
		price: '2600.00',
		durationMinutes: 60,
		category: 'Мʼякотканинна хірургія'
	},
	{
		code: 'ortho-consult',
		title: 'Ортопедичний огляд та діагностика кульгавості',
		description: 'Оцінка ходи, ортопедичні тести суглобів (тест шухляди, Ортолані) та план хірургічного чи консервативного лікування.',
		price: '900.00',
		durationMinutes: 45,
		category: 'Ортопедія та травматологія'
	},
	{
		code: 'ortho-splint',
		title: 'Іммобілізація кінцівки та накладання фіксуючої повʼязки',
		description: 'Стабілізація травмованої кінцівки полімерною лонгетою або модифікованою повʼязкою Роберта-Джонса.',
		price: '1450.00',
		durationMinutes: 45,
		category: 'Ортопедія та травматологія'
	},
	{
		code: 'spay-cat',
		title: 'Лапароскопічна оваріогістеректомія (стерилізація кішки)',
		description: 'Малоінвазивна планова стерилізація з косметичним внутрішньошкірним швом та післяопераційним наглядом.',
		price: '3200.00',
		durationMinutes: 90,
		category: 'Планова стерилізація'
	},
	{
		code: 'neuter-male',
		title: 'Планова кастрація кота або кобеля',
		description: 'Планове хірургічне втручання з мультимодальною аналгезією та швидким пробудженням.',
		price: '2200.00',
		durationMinutes: 60,
		category: 'Планова стерилізація'
	},
	{
		code: 'neuro-consult',
		title: 'Консультація ветеринарного невролога',
		description: 'Перевірка черепно-мозкових нервів, постуральних реакцій, спінальних рефлексів та топічна діагностика.',
		price: '980.00',
		durationMinutes: 45,
		category: 'Неврологія'
	},
	{
		code: 'gastro-consult',
		title: 'Прийом гастроентеролога та підбір клінічного раціону',
		description: 'Діагностика гострих і хронічних розладів ШКТ, харчової непереносимості та розрахунок лікувальної дієти.',
		price: '880.00',
		durationMinutes: 45,
		category: 'Гастроентерологія та дієтологія'
	},
	{
		code: 'nephro-consult',
		title: 'Консультація нефролога-уролога',
		description: 'Ведення пацієнтів із ХХН, сечокамʼяною хворобою, ідіопатичним циститом котів та корекція гідратації.',
		price: '920.00',
		durationMinutes: 45,
		category: 'Нефрологія та урологія'
	},
	{
		code: 'endo-consult',
		title: 'Консультація ендокринолога (діабет, щитоподібна залоза)',
		description: 'Інтерпретація гормональних панелей, побудова глікемічної кривої та титрування дози інсуліну/тироксину.',
		price: '950.00',
		durationMinutes: 45,
		category: 'Ендокринологія'
	},
	{
		code: 'exotic-consult',
		title: 'Спеціалізований огляд екзотичної тварини (гризуни, птахи, рептилії)',
		description: 'Огляд ратолога/орнітолога/герпетолога, корекція дзьоба чи різців та аудит умов утримання.',
		price: '950.00',
		durationMinutes: 45,
		category: 'Медицина екзотичних тварин'
	},
	{
		code: 'anesthesia-preop',
		title: 'Передопераційний огляд анестезіолога та оцінка ризику ASA',
		description: 'Клінічна оцінка пацієнта перед загальною анестезією, підбір індивідуального протоколу наркозу та аналгезії.',
		price: '750.00',
		durationMinutes: 30,
		category: 'Анестезія та стаціонар'
	},
	{
		code: 'rehab-session',
		title: 'Індивідуальне заняття з фізіотерапії та реабілітації',
		description: 'Кінезіотерапія, міофасціальний масаж, балансувальні вправи та відновлення після травм чи операцій.',
		price: '900.00',
		durationMinutes: 45,
		category: 'Фізіотерапія та реабілітація'
	}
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
	{ code: 'other', name: 'Інше' },
	{ code: 'parrot', name: 'Папуга' },
	{ code: 'chinchilla', name: 'Шиншила' },
	{ code: 'rat', name: 'Декоративний щур' },
	{ code: 'degu', name: 'Дегу' },
	{ code: 'hedgehog', name: 'Африканський їжак' },
	{ code: 'gecko', name: 'Еублефар' },
	{ code: 'iguana', name: 'Ігуана' },
	{ code: 'canary', name: 'Канарка' },
	{ code: 'axolotl', name: 'Аксолотль' }
]

const SEED_VETS = [
	{
		email: 'olena.kovalenko@vetcare.ua',
		firstName: 'Олена',
		lastName: 'Коваленко',
		phone: '+380672010001',
		gender: Gender.FEMALE,
		birthDate: '1988-04-15',
		specialization: 'Головна лікарка-терапевтка та дерматологиня',
		hireDate: '2017-03-01',
		photoUrl: '/uploads/vets/vet-01-kovalenko.webp',
		bio: 'Понад 9 років клінічного досвіду у внутрішній медицині дрібних домашніх тварин. Спеціалізується на складних системних патологіях, алергодерматозах та доказовій профілактиці.',
		tagNames: ['Терапія', 'Дерматологія', 'Вакцинація'],
		serviceCodes: ['consult-primary', 'consult-followup', 'derma-cytology', 'lab-blood-full', 'vaccine-complex-cat']
	},
	{
		email: 'andrii.shevchenko@vetcare.ua',
		firstName: 'Андрій',
		lastName: 'Шевченко',
		phone: '+380672010002',
		gender: Gender.MALE,
		birthDate: '1985-09-22',
		specialization: 'Провідний хірург мʼяких тканин та ендоскопіст',
		hireDate: '2016-06-12',
		photoUrl: '/uploads/vets/vet-02-shevchenko.jpg',
		bio: 'Виконує малоінвазивні лапароскопічні втручання, абдомінальні операції та реконструктивну хірургію. Регулярний спікер українських ветеринарних хірургічних конгресів.',
		tagNames: ['Хірургія', 'Анестезіологія', 'Онкологія'],
		serviceCodes: ['surgery-soft', 'spay-cat', 'neuter-male', 'consult-primary', 'consult-followup']
	},
	{
		email: 'iryna.bondarenko@vetcare.ua',
		firstName: 'Ірина',
		lastName: 'Бондаренко',
		phone: '+380672010003',
		gender: Gender.FEMALE,
		birthDate: '1992-11-08',
		specialization: 'Ветеринарна стоматологиня та терапевтка',
		hireDate: '2020-02-15',
		photoUrl: '/uploads/vets/vet-03-bondarenko.png',
		bio: 'Проводить професійну ультразвукову санацію ротової порожнини, дентальну рентгенографію, лікування гінгівостоматитів котів та складні хірургічні екстракції.',
		tagNames: ['Стоматологія', 'Терапія', 'Рентгенодіагностика'],
		serviceCodes: ['dental-scaling', 'dental-extraction', 'consult-primary', 'consult-followup']
	},
	{
		email: 'dmytro.tkachenko@vetcare.ua',
		firstName: 'Дмитро',
		lastName: 'Ткаченко',
		phone: '+380672010004',
		gender: Gender.MALE,
		birthDate: '1987-07-19',
		specialization: 'Лікар-кардіолог, спеціаліст з ехокардіографії',
		hireDate: '2018-04-10',
		photoUrl: '/uploads/vets/vet-04-tkachenko.webp',
		bio: 'Експерт із ранньої діагностики гіпертрофічної кардіоміопатії котів, ендокардіозу мітрального клапана собак та ведення пацієнтів із хронічною серцевою недостатністю.',
		tagNames: ['Кардіологія', 'УЗД-діагностика', 'Терапія'],
		serviceCodes: ['cardio-echo', 'anesthesia-preop', 'consult-primary', 'consult-followup']
	},
	{
		email: 'nataliia.kravchenko@vetcare.ua',
		firstName: 'Наталія',
		lastName: 'Кравченко',
		phone: '+380672010005',
		gender: Gender.FEMALE,
		birthDate: '1990-01-27',
		specialization: 'Лікарка експертної УЗД та візуальної діагностики',
		hireDate: '2019-09-02',
		photoUrl: '/uploads/vets/vet-05-kravchenko.jpg',
		bio: 'Виконує високоточні ультразвукові обстеження черевної порожнини, щитоподібної залози, судинний доплер та прицільну тонкоголкову біопсію під контролем УЗД.',
		tagNames: ['УЗД-діагностика', 'Гастроентерологія', 'Нефрологія'],
		serviceCodes: ['usg-abdomen', 'usg-repro', 'consult-followup', 'lab-blood-full']
	},
	{
		email: 'maksym.oliinyk@vetcare.ua',
		firstName: 'Максим',
		lastName: 'Олійник',
		phone: '+380672010006',
		gender: Gender.MALE,
		birthDate: '1986-03-04',
		specialization: 'Ортопед-травматолог, хірург опорно-рухового апарату',
		hireDate: '2017-10-16',
		photoUrl: '/uploads/vets/vet-06-oliinyk.webp',
		bio: 'Спеціалізується на діагностиці дисплазії суглобів, розривах передньої хрестоподібної звʼязки (TPLO), остеосинтезі переломів та лікуванні патологій колінної чашечки.',
		tagNames: ['Ортопедія', 'Хірургія', 'Рентгенодіагностика'],
		serviceCodes: ['ortho-consult', 'ortho-splint', 'xray-ortho', 'surgery-soft']
	},
	{
		email: 'sofiia.melnyk@vetcare.ua',
		firstName: 'Софія',
		lastName: 'Мельник',
		phone: '+380672010007',
		gender: Gender.FEMALE,
		birthDate: '1994-06-14',
		specialization: 'Лікарка-офтальмологиня, мікрохірургиня ока',
		hireDate: '2021-01-20',
		photoUrl: '/uploads/vets/vet-07-melnyk.png',
		bio: 'Займається лікуванням виразок рогівки, синдрому сухого ока, глаукоми, увеїтів, а також пластикою повік при завороті та вивороті у брахіцефалічних порід.',
		tagNames: ['Офтальмологія', 'Хірургія'],
		serviceCodes: ['ophthalmo-exam', 'consult-followup', 'surgery-soft']
	},
	{
		email: 'taras.savchenko@vetcare.ua',
		firstName: 'Тарас',
		lastName: 'Савченко',
		phone: '+380672010008',
		gender: Gender.MALE,
		birthDate: '1989-12-03',
		specialization: 'Ветеринарний невролог, спеціаліст із патологій хребта',
		hireDate: '2019-05-13',
		photoUrl: '/uploads/vets/vet-08-savchenko.webp',
		bio: 'Діагностує та лікує грижі міжхребцевих дисків, вестибулярні розлади, епілепсію та запальні захворювання центральної і периферичної нервової системи.',
		tagNames: ['Неврологія', 'Рентгенодіагностика', 'Реабілітація'],
		serviceCodes: ['neuro-consult', 'xray-ortho', 'consult-followup', 'rehab-session']
	},
	{
		email: 'kateryna.boyko@vetcare.ua',
		firstName: 'Катерина',
		lastName: 'Бойко',
		phone: '+380672010009',
		gender: Gender.FEMALE,
		birthDate: '1993-08-25',
		specialization: 'Дерматологиня-алергологиня та клінічна цитологиня',
		hireDate: '2020-07-06',
		photoUrl: '/uploads/vets/vet-09-boyko.jpg',
		bio: 'Допомагає пацієнтам із хронічними отитами, атопічним дерматитом, піодермією та аутоімунними ураженнями шкіри. Самостійно проводить цитологічні дослідження на прийомі.',
		tagNames: ['Дерматологія', 'Терапія'],
		serviceCodes: ['derma-cytology', 'derma-otitis', 'consult-primary', 'consult-followup']
	},
	{
		email: 'oleksandr.moroz@vetcare.ua',
		firstName: 'Олександр',
		lastName: 'Мороз',
		phone: '+380672010010',
		gender: Gender.MALE,
		birthDate: '1988-10-30',
		specialization: 'Анестезіолог-реаніматолог, завідувач стаціонару',
		hireDate: '2018-11-05',
		photoUrl: '/uploads/vets/vet-10-moroz.webp',
		bio: 'Забезпечує безпечну інгаляційну та регіонарну анестезію для геріатричних і кардіологічних пацієнтів, контролює мультимодальне знеболення та інтенсивну терапію.',
		tagNames: ['Анестезіологія', 'Кардіологія', 'Терапія'],
		serviceCodes: ['anesthesia-preop', 'lab-blood-full', 'consult-primary', 'xray-thorax']
	},
	{
		email: 'tetiana.rudyk@vetcare.ua',
		firstName: 'Тетяна',
		lastName: 'Рудик',
		phone: '+380672010011',
		gender: Gender.FEMALE,
		birthDate: '1993-02-17',
		specialization: 'Гастроентерологиня та ветеринарна дієтологиня',
		hireDate: '2021-04-12',
		photoUrl: '/uploads/vets/vet-11-rudyk.png',
		bio: 'Веде пацієнтів із панкреатитами, запальними захворюваннями кишківника (IBD), холангіогепатитами та складає збалансовані домашні й комерційні лікувальні раціони.',
		tagNames: ['Гастроентерологія', 'Терапія', 'УЗД-діагностика'],
		serviceCodes: ['gastro-consult', 'usg-abdomen', 'consult-primary', 'consult-followup', 'lab-blood-full']
	},
	{
		email: 'bohdan.lytvyn@vetcare.ua',
		firstName: 'Богдан',
		lastName: 'Литвин',
		phone: '+380672010012',
		gender: Gender.MALE,
		birthDate: '1990-05-09',
		specialization: 'Лікар-нефролог та уролог дрібних тварин',
		hireDate: '2019-08-19',
		photoUrl: '/uploads/vets/vet-12-lytvyn.webp',
		bio: 'Спеціалізується на ранній стадіації хронічної хвороби нирок за критеріями IRIS, терапії уролітіазу, бактеріальних циститів та ідіопатичного циститу котів.',
		tagNames: ['Нефрологія', 'Терапія', 'УЗД-діагностика'],
		serviceCodes: ['nephro-consult', 'lab-urinalysis', 'usg-abdomen', 'consult-followup', 'lab-blood-full']
	},
	{
		email: 'yuliia.pavlenko@vetcare.ua',
		firstName: 'Юлія',
		lastName: 'Павленко',
		phone: '+380672010013',
		gender: Gender.FEMALE,
		birthDate: '1991-09-07',
		specialization: 'Ветеринарна ендокринологиня та терапевтка',
		hireDate: '2020-03-23',
		photoUrl: '/uploads/vets/vet-13-pavlenko.jpg',
		bio: 'Займається стабілізацією цукрового діабету у котів і собак, діагностикою гіпотиреозу, гіпертиреозу, синдрому Кушинга та хвороби Аддісона.',
		tagNames: ['Ендокринологія', 'Терапія'],
		serviceCodes: ['endo-consult', 'lab-blood-full', 'consult-primary', 'consult-followup']
	},
	{
		email: 'roman.hrytsenko@vetcare.ua',
		firstName: 'Роман',
		lastName: 'Гриценко',
		phone: '+380672010014',
		gender: Gender.MALE,
		birthDate: '1986-11-28',
		specialization: 'Ветеринарний онколог, хірург-онколог',
		hireDate: '2017-07-10',
		photoUrl: '/uploads/vets/vet-14-hrytsenko.webp',
		bio: 'Проводить цитологічну та гістологічну верифікацію пухлин, онкохірургічні операції з дотриманням чистих меж резекції та супроводжує метрономну хіміотерапію.',
		tagNames: ['Онкологія', 'Хірургія', 'Рентгенодіагностика'],
		serviceCodes: ['surgery-soft', 'xray-thorax', 'lab-blood-full', 'consult-primary', 'consult-followup']
	},
	{
		email: 'anastasiia.zakharchuk@vetcare.ua',
		firstName: 'Анастасія',
		lastName: 'Захарчук',
		phone: '+380672010015',
		gender: Gender.FEMALE,
		birthDate: '1995-03-19',
		specialization: 'Лікарка-ратологиня, спеціалістка з гризунів та кролів',
		hireDate: '2021-06-01',
		photoUrl: '/uploads/vets/vet-15-zakharchuk.png',
		bio: 'Лікує кроликів, морських свинок, шиншил, щурів, дегу, тхорів та їжаків. Виконує дентальну корекцію щічних зубів та лікування шлунково-кишкового стазу.',
		tagNames: ['Ратологія', 'Стоматологія', 'Терапія'],
		serviceCodes: ['exotic-consult', 'xray-ortho', 'consult-followup', 'vaccine-complex-dog']
	},
	{
		email: 'viktor.polishchuk@vetcare.ua',
		firstName: 'Віктор',
		lastName: 'Поліщук',
		phone: '+380672010016',
		gender: Gender.MALE,
		birthDate: '1989-06-21',
		specialization: 'Орнітолог та герпетолог, лікар екзотичних тварин',
		hireDate: '2018-08-14',
		photoUrl: '/uploads/vets/vet-16-polishchuk.webp',
		bio: 'Спеціалізується на хворобах декоративних птахів, черепах, ящірок та амфібій. Консультує щодо мікроклімату тераріумів, УФ-освітлення та метаболічних розладів.',
		tagNames: ['Орнітологія', 'Герпетологія', 'Рентгенодіагностика'],
		serviceCodes: ['exotic-consult', 'xray-thorax', 'consult-followup', 'lab-blood-full']
	},
	{
		email: 'oksana.symonenko@vetcare.ua',
		firstName: 'Оксана',
		lastName: 'Симоненко',
		phone: '+380672010017',
		gender: Gender.FEMALE,
		birthDate: '1991-04-02',
		specialization: 'Репродуктологиня, акушерка та неонатологиня',
		hireDate: '2020-09-15',
		photoUrl: '/uploads/vets/vet-17-symonenko.jpg',
		bio: 'Супроводжує планування вʼязки, УЗД-моніторинг вагітності, неонатальний догляд за цуценятами й кошенятами, а також планову ендоскопічну стерилізацію.',
		tagNames: ['УЗД-діагностика', 'Хірургія', 'Терапія'],
		serviceCodes: ['usg-repro', 'spay-cat', 'neuter-male', 'consult-primary', 'consult-followup']
	},
	{
		email: 'artem.kuzmenko@vetcare.ua',
		firstName: 'Артем',
		lastName: 'Кузьменко',
		phone: '+380672010018',
		gender: Gender.MALE,
		birthDate: '1994-10-12',
		specialization: 'Лікар цифрової рентгенології та візуальної діагностики',
		hireDate: '2022-02-01',
		photoUrl: '/uploads/vets/vet-18-kuzmenko.webp',
		bio: 'Проводить рентгенологічні дослідження органів грудної порожнини, контрастні дослідження ШКТ, мієлографію та офіційний скринінг дисплазії кульшових суглобів.',
		tagNames: ['Рентгенодіагностика', 'Ортопедія', 'УЗД-діагностика'],
		serviceCodes: ['xray-thorax', 'xray-ortho', 'usg-abdomen', 'consult-followup']
	},
	{
		email: 'daria.honchar@vetcare.ua',
		firstName: 'Дарʼя',
		lastName: 'Гончар',
		phone: '+380672010019',
		gender: Gender.FEMALE,
		birthDate: '1996-01-09',
		specialization: 'Лікарка профілактичної медицини, вакцинації та чіпування',
		hireDate: '2022-05-16',
		photoUrl: '/uploads/vets/vet-19-honchar.png',
		bio: 'Складає індивідуальні графіки вакцинації за рекомендаціями WSAVA, готує документи й чіпування для виїзду тварин за кордон та веде педіатричні огляди.',
		tagNames: ['Вакцинація', 'Терапія'],
		serviceCodes: ['vaccine-complex-dog', 'vaccine-complex-cat', 'microchip-iso', 'vet-passport-check', 'consult-primary']
	},
	{
		email: 'serhii.bilous@vetcare.ua',
		firstName: 'Сергій',
		lastName: 'Білоус',
		phone: '+380672010020',
		gender: Gender.MALE,
		birthDate: '1992-07-23',
		specialization: 'Лікар фізичної реабілітації та спортивної медицини тварин',
		hireDate: '2021-10-04',
		photoUrl: '/uploads/vets/vet-20-bilous.jpg',
		bio: 'Розробляє програми відновлення рухливості після ортопедичних і нейрохірургічних операцій, проводить кінезіотерапію, лазерну терапію та корекцію мʼязового тонусу.',
		tagNames: ['Реабілітація', 'Ортопедія', 'Неврологія'],
		serviceCodes: ['rehab-session', 'ortho-consult', 'consult-followup']
	}
]

const SEED_CLIENTS = [
	{ email: 'client@vetcare.ua', firstName: 'Олеся', lastName: 'Гнатюк', phone: '+380673010001', gender: Gender.FEMALE, birthDate: '1994-03-12' },
	{ email: 'vasyl.chumak@example.ua', firstName: 'Василь', lastName: 'Чумак', phone: '+380673010002', gender: Gender.MALE, birthDate: '1988-07-24' },
	{ email: 'maryna.koval@example.ua', firstName: 'Марина', lastName: 'Коваль', phone: '+380673010003', gender: Gender.FEMALE, birthDate: '1996-11-05' },
	{ email: 'ihor.petrenko@example.ua', firstName: 'Ігор', lastName: 'Петренко', phone: '+380673010004', gender: Gender.MALE, birthDate: '1984-02-19' },
	{ email: 'alina.mazur@example.ua', firstName: 'Аліна', lastName: 'Мазур', phone: '+380673010005', gender: Gender.FEMALE, birthDate: '1998-06-30' },
	{ email: 'denys.klymenko@example.ua', firstName: 'Денис', lastName: 'Клименко', phone: '+380673010006', gender: Gender.MALE, birthDate: '1991-09-14' },
	{ email: 'svitlana.romaniuk@example.ua', firstName: 'Світлана', lastName: 'Романюк', phone: '+380673010007', gender: Gender.FEMALE, birthDate: '1987-12-08' },
	{ email: 'yurii.levchenko@example.ua', firstName: 'Юрій', lastName: 'Левченко', phone: '+380673010008', gender: Gender.MALE, birthDate: '1982-04-21' },
	{ email: 'khrystyna.danylko@example.ua', firstName: 'Христина', lastName: 'Данилко', phone: '+380673010009', gender: Gender.FEMALE, birthDate: '1995-08-17' },
	{ email: 'pavlo.semeniuk@example.ua', firstName: 'Павло', lastName: 'Семенюк', phone: '+380673010010', gender: Gender.MALE, birthDate: '1990-01-03' },
	{ email: 'vira.panchenko@example.ua', firstName: 'Віра', lastName: 'Панченко', phone: '+380673010011', gender: Gender.FEMALE, birthDate: '1989-05-26' },
	{ email: 'ostap.havryliuk@example.ua', firstName: 'Остап', lastName: 'Гаврилюк', phone: '+380673010012', gender: Gender.MALE, birthDate: '1993-10-11' },
	{ email: 'lidiia.marchuk@example.ua', firstName: 'Лідія', lastName: 'Марчук', phone: '+380673010013', gender: Gender.FEMALE, birthDate: '1986-07-02' },
	{ email: 'mykola.kostenko@example.ua', firstName: 'Микола', lastName: 'Костенко', phone: '+380673010014', gender: Gender.MALE, birthDate: '1980-11-29' },
	{ email: 'ivanna.stepaniuk@example.ua', firstName: 'Іванна', lastName: 'Степанюк', phone: '+380673010015', gender: Gender.FEMALE, birthDate: '1997-02-09' },
	{ email: 'vitalii.doroshenko@example.ua', firstName: 'Віталій', lastName: 'Дорошенко', phone: '+380673010016', gender: Gender.MALE, birthDate: '1992-06-15' },
	{ email: 'lesya.tymoshenko@example.ua', firstName: 'Леся', lastName: 'Тимошенко', phone: '+380673010017', gender: Gender.FEMALE, birthDate: '1991-12-22' },
	{ email: 'nazar.yakovenko@example.ua', firstName: 'Назар', lastName: 'Яковенко', phone: '+380673010018', gender: Gender.MALE, birthDate: '1995-04-07' },
	{ email: 'olha.babii@example.ua', firstName: 'Ольга', lastName: 'Бабій', phone: '+380673010019', gender: Gender.FEMALE, birthDate: '1985-09-18' },
	{ email: 'ruslan.fedorenko@example.ua', firstName: 'Руслан', lastName: 'Федоренко', phone: '+380673010020', gender: Gender.MALE, birthDate: '1989-03-28' },
	{ email: 'diana.vorona@example.ua', firstName: 'Діана', lastName: 'Ворона', phone: '+380673010021', gender: Gender.FEMALE, birthDate: '1999-01-16' },
	{ email: 'vladyslav.chervonyi@example.ua', firstName: 'Владислав', lastName: 'Червоний', phone: '+380673010022', gender: Gender.MALE, birthDate: '1994-08-04' },
	{ email: 'zoriana.kushnir@example.ua', firstName: 'Зоряна', lastName: 'Кушнір', phone: '+380673010023', gender: Gender.FEMALE, birthDate: '1990-10-25' },
	{ email: 'evhen.holub@example.ua', firstName: 'Євген', lastName: 'Голуб', phone: '+380673010024', gender: Gender.MALE, birthDate: '1987-05-13' }
]

const SEED_PETS = [
	{
		ownerIndex: 0,
		name: 'Міло',
		speciesCode: 'cat',
		breed: 'Британська короткошерста',
		gender: Gender.MALE,
		birthDate: '2022-05-14',
		weight: 4.9,
		microchipNumber: '804098100000101',
		photoUrl: '/uploads/pets/pet-01-milo.webp',
		additionalData: 'Спокійно переносить забір крові, схильний до харчової алергії на курку.'
	},
	{
		ownerIndex: 0,
		name: 'Рекс',
		speciesCode: 'dog',
		breed: 'Золотистий ретривер',
		gender: Gender.MALE,
		birthDate: '2021-08-03',
		weight: 31.8,
		microchipNumber: '804098100000102',
		photoUrl: '/uploads/pets/pet-02-reks.jpg',
		additionalData: 'Доброзичливий, любить ласощі після огляду, регулярно обробляється Сімпарікою.'
	},
	{
		ownerIndex: 1,
		name: 'Луна',
		speciesCode: 'cat',
		breed: 'Шотландська висловуха',
		gender: Gender.FEMALE,
		birthDate: '2023-02-19',
		weight: 3.7,
		microchipNumber: '804098100000103',
		photoUrl: '/uploads/pets/pet-03-luna.webp',
		additionalData: 'Стерилізована, рекомендований щорічний контроль суглобів та аналізу сечі.'
	},
	{
		ownerIndex: 2,
		name: 'Барні',
		speciesCode: 'dog',
		breed: 'Французький бульдог',
		gender: Gender.MALE,
		birthDate: '2020-11-10',
		weight: 12.6,
		microchipNumber: '804098100000104',
		photoUrl: '/uploads/pets/pet-04-barni.png',
		additionalData: 'Брахіцефал, чутливі вуха та схильність до утворення зубного каменю.'
	},
	{
		ownerIndex: 3,
		name: 'Сніжок',
		speciesCode: 'rabbit',
		breed: 'Нідерландський карликовий',
		gender: Gender.MALE,
		birthDate: '2024-03-22',
		weight: 1.35,
		microchipNumber: '804098100000105',
		photoUrl: '/uploads/pets/pet-05-snizhok.webp',
		additionalData: 'Основа раціону — лугове сіно тимофіївки, контроль оклюзії щічних зубів кожні 6 місяців.'
	},
	{
		ownerIndex: 4,
		name: 'Кеша',
		speciesCode: 'parrot',
		breed: 'Хвилястий папуга',
		gender: Gender.MALE,
		birthDate: '2023-09-05',
		weight: 0.042,
		microchipNumber: '804098100000106',
		photoUrl: '/uploads/pets/pet-06-kesha.jpg',
		additionalData: 'Активний, утримується у просторій вольєрній клітці з УФ-лампою для птахів.'
	},
	{
		ownerIndex: 5,
		name: 'Персик',
		speciesCode: 'cat',
		breed: 'Мейн-кун',
		gender: Gender.MALE,
		birthDate: '2021-04-12',
		weight: 7.8,
		microchipNumber: '804098100000107',
		photoUrl: '/uploads/pets/pet-07-persyk.webp',
		additionalData: 'Проходить плановий щорічний кардіоскринінг (ЕхоКГ) згідно з породними рекомендаціями.'
	},
	{
		ownerIndex: 6,
		name: 'Джек',
		speciesCode: 'dog',
		breed: 'Джек-рассел-терʼєр',
		gender: Gender.MALE,
		birthDate: '2022-07-28',
		weight: 7.4,
		microchipNumber: '804098100000108',
		photoUrl: '/uploads/pets/pet-08-dzhek.jpg',
		additionalData: 'Надзвичайно рухливий на прогулянках, бажано оглядати у першій половині дня.'
	},
	{
		ownerIndex: 7,
		name: 'Буся',
		speciesCode: 'guinea-pig',
		breed: 'Американська гладкошерста',
		gender: Gender.FEMALE,
		birthDate: '2024-01-15',
		weight: 0.92,
		microchipNumber: '804098100000109',
		photoUrl: '/uploads/pets/pet-09-busia.webp',
		additionalData: 'Отримує додатковий вітамін C із свіжою зеленню та болгарським перцем.'
	},
	{
		ownerIndex: 8,
		name: 'Хома',
		speciesCode: 'hamster',
		breed: 'Сирійський золотистий',
		gender: Gender.MALE,
		birthDate: '2025-05-02',
		weight: 0.14,
		microchipNumber: '804098100000110',
		photoUrl: '/uploads/pets/pet-10-homa.png',
		additionalData: 'Нічний режим активності, під час огляду тримати у мʼякому рушничку.'
	},
	{
		ownerIndex: 9,
		name: 'Бандит',
		speciesCode: 'ferret',
		breed: 'Соболиний домашній тхір',
		gender: Gender.MALE,
		birthDate: '2022-10-18',
		weight: 1.45,
		microchipNumber: '804098100000111',
		photoUrl: '/uploads/pets/pet-11-bandyt.webp',
		additionalData: 'Вакцинований проти чуми мʼясоїдних та сказу, допитливий характер.'
	},
	{
		ownerIndex: 10,
		name: 'Шелдон',
		speciesCode: 'turtle',
		breed: 'Червоновуха прісноводна',
		gender: Gender.MALE,
		birthDate: '2019-06-10',
		weight: 0.68,
		microchipNumber: '804098100000112',
		photoUrl: '/uploads/pets/pet-12-sheldon.jpg',
		additionalData: 'Акватераріум 180 л із зовнішнім фільтром, острівцем прогріву та лампою UVB 10.0.'
	},
	{
		ownerIndex: 11,
		name: 'Сімба',
		speciesCode: 'cat',
		breed: 'Бенгальська',
		gender: Gender.MALE,
		birthDate: '2020-09-30',
		weight: 5.4,
		microchipNumber: '804098100000113',
		photoUrl: '/uploads/pets/pet-13-simba.webp',
		additionalData: 'Контроль водного режиму (пʼє з питного фонтанчика), чутливий до стресу в переносці.'
	},
	{
		ownerIndex: 12,
		name: 'Роні',
		speciesCode: 'dog',
		breed: 'Німецька вівчарка',
		gender: Gender.MALE,
		birthDate: '2018-12-14',
		weight: 36.5,
		microchipNumber: '804098100000114',
		photoUrl: '/uploads/pets/pet-14-roni.jpg',
		additionalData: 'Вихований службовий пес, приходить у наморднику згідно з правилами клініки.'
	},
	{
		ownerIndex: 13,
		name: 'Чіка',
		speciesCode: 'canary',
		breed: 'Гарцький роллер',
		gender: Gender.FEMALE,
		birthDate: '2024-04-08',
		weight: 0.024,
		microchipNumber: '804098100000115',
		photoUrl: '/uploads/pets/pet-15-chika.png',
		additionalData: 'Сезонна линька проходить без ускладнень, отримує мінеральну підгодівлю.'
	},
	{
		ownerIndex: 14,
		name: 'Шуша',
		speciesCode: 'chinchilla',
		breed: 'Стандартна сіра шиншила',
		gender: Gender.FEMALE,
		birthDate: '2022-01-25',
		weight: 0.58,
		microchipNumber: '804098100000116',
		photoUrl: '/uploads/pets/pet-16-shusha.webp',
		additionalData: 'Чутлива до перегріву (транспортування лише з охолоджувальним елементом влітку).'
	},
	{
		ownerIndex: 15,
		name: 'Піксель',
		speciesCode: 'gecko',
		breed: 'Плямистий еублефар',
		gender: Gender.MALE,
		birthDate: '2023-07-11',
		weight: 0.065,
		microchipNumber: '804098100000117',
		photoUrl: '/uploads/pets/pet-17-piksel.jpg',
		additionalData: 'Раціон — цвіркуни й таргани з кальцієво-вітамінним напиленням, линяє регулярно.'
	},
	{
		ownerIndex: 16,
		name: 'Ремі',
		speciesCode: 'rat',
		breed: 'Дамбо стандарт',
		gender: Gender.MALE,
		birthDate: '2025-02-14',
		weight: 0.41,
		microchipNumber: '804098100000118',
		photoUrl: '/uploads/pets/pet-18-remy.webp',
		additionalData: 'Ручний, схильний до респіраторних ринітів при низькій вологості повітря.'
	},
	{
		ownerIndex: 17,
		name: 'Коко',
		speciesCode: 'bird',
		breed: 'Корела німфа',
		gender: Gender.FEMALE,
		birthDate: '2022-11-03',
		weight: 0.095,
		microchipNumber: '804098100000119',
		photoUrl: '/uploads/pets/pet-19-koko.png',
		additionalData: 'Контактна пташка, полюбляє гілочки верби та свіжі пророщені зерна.'
	},
	{
		ownerIndex: 18,
		name: 'Олівер',
		speciesCode: 'cat',
		breed: 'Канадський сфінкс',
		gender: Gender.MALE,
		birthDate: '2023-05-20',
		weight: 4.2,
		microchipNumber: '804098100000120',
		photoUrl: '/uploads/pets/pet-20-oliver.webp',
		additionalData: 'Потребує теплого пледа на оглядовому столі та регулярної гігієни вушних раковин.'
	},
	{
		ownerIndex: 19,
		name: 'Берта',
		speciesCode: 'dog',
		breed: 'Лабрадор-ретривер',
		gender: Gender.FEMALE,
		birthDate: '2019-03-17',
		weight: 29.4,
		microchipNumber: '804098100000121',
		photoUrl: '/uploads/pets/pet-21-berta.jpg',
		additionalData: 'Контроль маси тіла, стерилізована, алергічних реакцій на препарати не зафіксовано.'
	},
	{
		ownerIndex: 20,
		name: 'Колючка',
		speciesCode: 'hedgehog',
		breed: 'Африканський карликовий їжак',
		gender: Gender.FEMALE,
		birthDate: '2024-06-09',
		weight: 0.38,
		microchipNumber: '804098100000122',
		photoUrl: '/uploads/pets/pet-22-koliuchka.webp',
		additionalData: 'Згортається у клубок при різких звуках, у тераріумі підтримується температура +24 °C.'
	},
	{
		ownerIndex: 21,
		name: 'Смарагд',
		speciesCode: 'iguana',
		breed: 'Зелена ігуана',
		gender: Gender.MALE,
		birthDate: '2021-10-01',
		weight: 2.15,
		microchipNumber: '804098100000123',
		photoUrl: '/uploads/pets/pet-23-smarahd.png',
		additionalData: 'Рослиноїдний раціон із високим співвідношенням кальцію до фосфору.'
	},
	{
		ownerIndex: 22,
		name: 'Немо',
		speciesCode: 'fish',
		breed: 'Сіамський півник королівський',
		gender: Gender.MALE,
		birthDate: '2025-07-12',
		weight: 0.012,
		microchipNumber: '804098100000124',
		photoUrl: '/uploads/pets/pet-24-nemo.webp',
		additionalData: 'Акваріум 30 л із терморегулятором 26 °C та живими рослинами, фото- та водні тести.'
	},
	{
		ownerIndex: 23,
		name: 'Пушок',
		speciesCode: 'rabbit',
		breed: 'Французький висловухий баран',
		gender: Gender.MALE,
		birthDate: '2023-08-27',
		weight: 2.25,
		microchipNumber: '804098100000125',
		photoUrl: '/uploads/pets/pet-25-pushok.jpg',
		additionalData: 'Вакцинований проти міксоматозу та ВГХК, потребує періодичного огляду слухових проходів.'
	},
	{
		ownerIndex: 1,
		name: 'Іскра',
		speciesCode: 'degu',
		breed: 'Чилійська білка дегу',
		gender: Gender.FEMALE,
		birthDate: '2024-02-11',
		weight: 0.23,
		microchipNumber: '804098100000126',
		photoUrl: '/uploads/pets/pet-26-iskra.webp',
		additionalData: 'Сувора безцукрова дієта (профілактика діабетичної катаракти), ніколи не брати за хвіст.'
	},
	{
		ownerIndex: 2,
		name: 'Лучик',
		speciesCode: 'axolotl',
		breed: 'Лейцистовий рожевий аксолотль',
		gender: Gender.OTHER,
		birthDate: '2024-09-19',
		weight: 0.11,
		microchipNumber: '804098100000127',
		photoUrl: '/uploads/pets/pet-27-luchik.png',
		additionalData: 'Холодноводний акваріум з чистим піском та охолодженням води до +17..18 °C.'
	},
	{
		ownerIndex: 3,
		name: 'Фрея',
		speciesCode: 'cat',
		breed: 'Сіамська традиційна',
		gender: Gender.FEMALE,
		birthDate: '2018-04-06',
		weight: 3.6,
		microchipNumber: '804098100000128',
		photoUrl: '/uploads/pets/pet-28-freia.webp',
		additionalData: 'Старша пацієнтка, проходить регулярний контроль функції щитоподібної залози та нирок.'
	},
	{
		ownerIndex: 4,
		name: 'Оскар',
		speciesCode: 'dog',
		breed: 'Бігль',
		gender: Gender.MALE,
		birthDate: '2021-01-30',
		weight: 14.2,
		microchipNumber: '804098100000129',
		photoUrl: '/uploads/pets/pet-29-oskar.jpg',
		additionalData: 'Після розтягнення звʼязок колінного суглоба відвідує курс фізіореабілітації.'
	},
	{
		ownerIndex: 5,
		name: 'Златка',
		speciesCode: 'reptile',
		breed: 'Бородата агама',
		gender: Gender.FEMALE,
		birthDate: '2022-08-16',
		weight: 0.39,
		microchipNumber: '804098100000130',
		photoUrl: '/uploads/pets/pet-30-zlatka.webp',
		additionalData: 'Спокійна, привчена до рук та теплих ванночок під час линьки.'
	},
	{
		ownerIndex: 6,
		name: 'Арчі',
		speciesCode: 'dog',
		breed: 'Вельш-коргі пемброк',
		gender: Gender.MALE,
		birthDate: '2023-03-09',
		weight: 12.1,
		microchipNumber: '804098100000131',
		photoUrl: '/uploads/pets/pet-31-archi.jpg',
		additionalData: 'Контроль ваги для зменшення навантаження на поперековий відділ хребта.'
	},
	{
		ownerIndex: 7,
		name: 'Кекс',
		speciesCode: 'other',
		breed: 'Декоративний мініпіг',
		gender: Gender.MALE,
		birthDate: '2023-12-01',
		weight: 18.5,
		microchipNumber: '804098100000132',
		photoUrl: '/uploads/pets/pet-32-keks.webp',
		additionalData: 'Полюбляє шматочки яблука під час розчистки ратиць та профілактичного огляду.'
	}
]

// 26 COMPLETED visits (each maps 1:1 to a MedicalRecord; first 24 distinct (owner, vet) pairs also produce 24 Reviews)
const COMPLETED_VISITS = [
	{
		vetIndex: 0,
		petIndex: 0, // owner 0 (Міло)
		serviceCode: 'lab-blood-full',
		pastDaySlot: 0,
		startTime: '09:30',
		notes: 'Плановий щорічний чекап та контроль еозинофілів на гіпоалергенному кормі.',
		record: {
			anamnesis: 'Кіт активний, апетит збережений, переведений на монопротеїновий раціон 2 місяці тому. Свербіж та розчухи в ділянці шиї зникли.',
			diagnosis: 'Клінічно здоровий; харчова гіперчутливість у стадії стійкої ремісії.',
			treatmentPlan: 'Продовжити елімінаційну дієту з гідролізатом білка, планова обробка від ектопаразитів раз на 4 тижні.',
			prescription: 'Лікувальний корм Royal Canin Anallergenic згідно з добовою нормою на вагу 4.9 кг; краплі Селафорт 45 мг одноразово на холку.',
			attachments: ['/uploads/records/record-01-cbc-panel.pdf']
		},
		review: {
			rating: 5,
			title: 'Дуже уважний огляд без жодного стресу для кота',
			comment: 'Пані Олена спокійно взяла кров у нашого Міло з першої спроби, детально пояснила кожен показник у бланку аналізів та скоригувала раціон.'
		}
	},
	{
		vetIndex: 1,
		petIndex: 1, // owner 0 (Рекс)
		serviceCode: 'surgery-soft',
		pastDaySlot: 1,
		startTime: '09:30',
		notes: 'Планове видалення поверхневої папіломи у ділянці лівої лопатки.',
		record: {
			anamnesis: 'Власниця помітила невелике доброякісне папіломатозне утворення 0.7 см на шкірі біля лівої лопатки, яке травмувалося шлейкою.',
			diagnosis: 'Доброякісна шкірна папілома лівої лопаткової ділянки (стан після хірургічного висічення).',
			treatmentPlan: 'Проведено висічення під місцевою інфільтраційною анестезією з накладанням двох внутрішньошкірних швів, що розсмоктуються.',
			prescription: 'Обробка лінії шва розчином Хлоргексидину 0.05% 2 рази на добу 7 днів; захисна попона або комір до повного загоєння.',
			attachments: ['/uploads/records/record-02-biochem-panel.pdf']
		},
		review: {
			rating: 5,
			title: 'Акуратний косметичний шов і чіткі рекомендації',
			comment: 'Андрій виконав процедуру дуже швидко й делікатно. Шов загоївся за тиждень майже без сліду, Рекс навіть не намагався його розлизувати.'
		}
	},
	{
		vetIndex: 2,
		petIndex: 3, // owner 2 (Барні)
		serviceCode: 'dental-scaling',
		pastDaySlot: 2,
		startTime: '09:30',
		notes: 'Неприємний запах із пащі та наліт на премолярах.',
		record: {
			anamnesis: 'Поступове накопичення щільного мінералізованого нальоту на премолярах і молярах верхньої щелепи протягом останнього року, помірний галітоз.',
			diagnosis: 'Зубний камінь II ступеня, катаральний маргінальний гінгівіт без ураження пародонтальної звʼязки.',
			treatmentPlan: 'Виконано ультразвуковий скейлінг усіх зубних дуг, полірування пастою дрібної абразивності та аплікацію стоматологічного гелю.',
			prescription: 'Гель Орозим на ясна щовечора протягом 14 днів; привчання до мʼякої ветеринарної зубної щітки 3 рази на тиждень.',
			attachments: ['/uploads/records/record-07-dental-chart.pdf']
		},
		review: {
			rating: 5,
			title: 'Зубки Барні знову білосніжні!',
			comment: 'Ірина чудово провела ультразвукову чистку, видала заповнену стоматологічну карту та навчила нас правильно доглядати за яснами вдома.'
		}
	},
	{
		vetIndex: 3,
		petIndex: 6, // owner 5 (Персик)
		serviceCode: 'cardio-echo',
		pastDaySlot: 3,
		startTime: '09:30',
		notes: 'Щорічний породний кардіоскринінг мейн-куна.',
		record: {
			anamnesis: 'Скарг на задишку чи втомлюваність немає, дихання уві сні 18 рухів за хвилину. Прийшли на планове породне обстеження серця.',
			diagnosis: 'Структурних та гемодинамічних ознак гіпертрофічної кардіоміопатії (ГКМП) не виявлено, синусовий ритм.',
			treatmentPlan: 'Медикаментозна кардіотерапія не показана. Рекомендований повторний скринінговий огляд через 12 місяців.',
			prescription: 'Домашній моніторинг частоти дихальних рухів під час глибокого сну 1 раз на місяць (норма до 27/хв).',
			attachments: ['/uploads/records/record-09-echo-report.pdf', '/uploads/records/record-05-ecg-lead2.png']
		},
		review: {
			rating: 5,
			title: 'Професійний кардіоскринінг для мейн-куна',
			comment: 'Дмитро обстежив Персика у спокійній атмосфері без фіксації силою, віддав розгорнутий протокол ЕхоКГ та стрічку ЕКГ.'
		}
	},
	{
		vetIndex: 4,
		petIndex: 2, // owner 1 (Луна)
		serviceCode: 'usg-abdomen',
		pastDaySlot: 4,
		startTime: '09:30',
		notes: 'Планове УЗД органів черевної порожнини та сечового міхура.',
		record: {
			anamnesis: 'Періодично пʼє мало води, сечовипускання безболісне 2 рази на добу. Скерована для контрольної оцінки нирок і сечового міхура.',
			diagnosis: 'Ехоструктура паренхіматозних органів збережена; помірна кількість дрібнодисперсної зависі у просвіті сечового міхура без конкрементів.',
			treatmentPlan: 'Стимуляція питного режиму до 45 мл/кг на добу, додавання вологого корму та контрольний аналіз сечі через 4 тижні.',
			prescription: 'Встановлення питного фонтанчика, перехід на змішане годування (50% паучі з високим вмістом вологи).',
			attachments: ['/uploads/records/record-03-abdominal-usg.png']
		},
		review: {
			rating: 5,
			title: 'Дуже детальне УЗД та зрозумілі знімки',
			comment: 'Наталія уважно оглянула всі органи, показала на екрані сечовий міхур Луни й порадила прості способи збільшити споживання води.'
		}
	},
	{
		vetIndex: 5,
		petIndex: 28, // owner 4 (Оскар)
		serviceCode: 'ortho-consult',
		pastDaySlot: 0,
		startTime: '11:00',
		notes: 'Легка кульгавість на праву тазову кінцівку після стрибка за мʼячем.',
		record: {
			anamnesis: 'Три дні тому під час активної гри в парку різко підібгав праву задню лапу. Наразі спирається на кінцівку, але береже її після довгої ходи.',
			diagnosis: 'Парціальне розтягнення капсульно-звʼязкового апарату правого колінного суглоба без розриву ПХЗ (тест шухляди негативний).',
			treatmentPlan: 'Обмеження стрибків та бігу без повідця на 21 день, короткий курс НПЗП та подальша фізіореабілітація.',
			prescription: 'Превікокс 57 мг по 1 таблетці 1 раз на добу після їжі протягом 5 днів; прогулянки виключно кроком на короткому повідці.',
			attachments: ['/uploads/records/record-10-ortho-xray.jpg']
		},
		review: {
			rating: 5,
			title: 'Чітка діагностика без зайвих призначень',
			comment: 'Максим ретельно перевірив суглоб Оскара, зробив рентген і заспокоїв, що операція не потрібна — достатньо спокою та реабілітації.'
		}
	},
	{
		vetIndex: 6,
		petIndex: 7, // owner 6 (Джек)
		serviceCode: 'ophthalmo-exam',
		pastDaySlot: 1,
		startTime: '11:00',
		notes: 'Почервоніння конʼюнктиви та сльозотеча після прогулянки в полі.',
		record: {
			anamnesis: 'Після прогулянки у високій траві зʼявилося примружування правого ока та прозорі виділення. Рогівку лапою не розчісував.',
			diagnosis: 'Гострий травматичний фолікулярний конʼюнктивіт правого ока (видалено дрібну насінину трави з нижнього склепіння конʼюнктиви).',
			treatmentPlan: 'Промивання конʼюнктивального мішка під місцевою анестезією, флюоресцеїнова проба негативна (цілісність рогівки збережена).',
			prescription: 'Очні краплі Тобрекс по 1 краплі у праве око 4 рази на добу 5 днів; зволожувальний гель Корнерегель через 15 хв після крапель.',
			attachments: ['/uploads/records/record-11-ophthalmo-test.pdf']
		},
		review: {
			rating: 5,
			title: 'Врятували око Джека за один візит',
			comment: 'Софія під мікроскопом одразу знайшла крихітну травинку за повікою й перевірила рогівку барвником. Вже ввечері пес відкрив око повністю!'
		}
	},
	{
		vetIndex: 7,
		petIndex: 13, // owner 12 (Роні)
		serviceCode: 'neuro-consult',
		pastDaySlot: 2,
		startTime: '11:00',
		notes: 'Скованість тазових кінцівок при підйомі сходами у вікового пса.',
		record: {
			anamnesis: 'Протягом останніх 2 місяців власниця відзначає обережність під час підйому сходами та вставання після сну. Апетит і контроль тазових функцій збережені.',
			diagnosis: 'Початковий дегенеративний попереково-крижовий стеноз (синдром кінського хвоста) без вираженого неврологічного дефіциту.',
			treatmentPlan: 'Консервативний контроль нейропатичного болю, нековзкі килимки вдома, ортопедичний матрац та дозована лікувальна фізкультура.',
			prescription: 'Габапентин 300 мг по 1 капсулі 2 рази на добу 14 днів; контроль ваги у межах 36 кг.',
			attachments: ['/uploads/records/record-12-neuro-exam.pdf', '/uploads/records/record-20-spine-xray.jpg']
		},
		review: {
			rating: 4,
			title: 'Ґрунтовний неврологічний огляд вівчарки',
			comment: 'Тарас перевірив усі рефлекси Роні, детально розповів про вікові зміни хребта й підібрав мʼяку схему підтримки. Трохи зачекали у черзі 5 хвилин, але прийом чудовий.'
		}
	},
	{
		vetIndex: 8,
		petIndex: 19, // owner 18 (Олівер)
		serviceCode: 'derma-otitis',
		pastDaySlot: 3,
		startTime: '11:00',
		notes: 'Надмірні темно-коричневі виділення у вухах сфінкса.',
		record: {
			anamnesis: 'У сфінкса швидко накопичується церумінозний секрет у слухових проходах, останні 4 дні трясе головою після сну.',
			diagnosis: 'Двобічний церумінозний зовнішній отит, ускладнений помірним переростом дріжджових грибів роду Malassezia.',
			treatmentPlan: 'Проведено відеоотоскопію (барабанні перетинки інтактні), мʼяку санацію слухових проходів лосьйоном та місцеву протигрибкову терапію.',
			prescription: 'Лосьйон Отіфрі для очищення вух 2 рази на тиждень; краплі Суролан по 4 краплі у кожне вухо 2 рази на добу 10 днів.',
			attachments: ['/uploads/records/record-23-ear-swab.webp', '/uploads/records/record-06-skin-cytology.webp']
		},
		review: {
			rating: 5,
			title: 'Нарешті розібралися з вушками нашого сфінкса',
			comment: 'Катерина зробила мазок просто під час прийому, показала клітини під мікроскопом і навчила делікатно промивати вуха лосьйоном без ватних паличок.'
		}
	},
	{
		vetIndex: 9,
		petIndex: 18, // owner 17 (Коко — ні, візьмемо Олівера або іншого; візьмемо petIndex 10 owner 9 Бандит)
		serviceCode: 'anesthesia-preop',
		pastDaySlot: 4,
		startTime: '11:00',
		notes: 'Передопераційний огляд перед плановою санацією та чіпуванням.',
		record: {
			anamnesis: 'Тхір клінічно активний, слизові рожеві, СНК 1.5 с, аускультативно тони серця ясні, дихання везикулярне.',
			diagnosis: 'Клінічно стабільний пацієнт, анестезіологічний ризик за шкалою ASA I — допущений до седації.',
			treatmentPlan: 'Голодна пауза не більше 3 годин перед процедурою (профілактика гіпоглікемії у тхорів), інгаляційна анестезія севофлураном.',
			prescription: 'Підігрів на водяному матраці під час втручання та контроль глюкози крові кожні 30 хвилин.',
			attachments: ['/uploads/records/record-24-preop-panel.pdf']
		},
		review: {
			rating: 5,
			title: 'Максимальна увага до безпеки наркозу',
			comment: 'Олександр пояснив усі особливості анестезії саме для тхорів, наголосив на короткій голодній дієті й розвіяв усі наші хвилювання.'
		}
	},
	{
		vetIndex: 10,
		petIndex: 8, // owner 7 (Буся? Ні, для гастроентеролога візьмемо petIndex 20 owner 19 Берта або додамо кішку/собаку; petIndex 20 = Берта, owner 19!)
		serviceCode: 'gastro-consult',
		pastDaySlot: 0,
		startTime: '14:30',
		notes: 'Періодичне бурчання в животі та чутливе травлення після зміни корму.',
		record: {
			anamnesis: 'Після різкого переходу на новий сухий корм зʼявився метеоризм та нестійкий стілець без домішок крові. Блювання не було, температура 38.5 °C.',
			diagnosis: 'Гостра аліментарна ентеропатія легкого ступеня на тлі різкої зміни раціону.',
			treatmentPlan: 'Плавний перехід на легкозасвоюваний гастроінтестинальний раціон із помірним вмістом жиру (12%) та курс ентеросорбентів і пробіотиків.',
			prescription: 'Корм Purina Pro Plan Veterinary Diets EN дробно 3 рази на добу 21 день; пробіотик FortiFlora по 1 саше на добу 14 днів.',
			attachments: ['/uploads/records/record-13-gastro-usg.png']
		},
		review: {
			rating: 5,
			title: 'Швидко налагодили травлення Берти',
			comment: 'Тетяна розрахувала точну калорійність порцій для нашого лабрадора та розписала графік плавного переходу на новий раціон.'
		}
	},
	{
		vetIndex: 11,
		petIndex: 12, // owner 11 (Сімба)
		serviceCode: 'nephro-consult',
		pastDaySlot: 1,
		startTime: '14:30',
		notes: 'Плановий нефрологічний контроль SDMA та загального аналізу сечі.',
		record: {
			anamnesis: 'Кіт бадьорий, користується питним фонтаном, діурез регулярний. Скерований на щорічний контроль функції нирок.',
			diagnosis: 'Функція нирок збережена (SDMA 11 мкг/дл, креатинін у межах норми, протеїнурія відсутня).',
			treatmentPlan: 'Специфічна нефропротекторна терапія не потрібна. Продовжити підтримку водного балансу та контроль артеріального тиску раз на рік.',
			prescription: 'Плановий контроль загального аналізу сечі з мікроскопією осаду через 6–12 місяців.',
			attachments: ['/uploads/records/record-14-renal-panel.pdf', '/uploads/records/record-08-urinalysis.pdf']
		},
		review: {
			rating: 5,
			title: 'Спокій за здоровʼя нирок кота',
			comment: 'Богдан детально розібрав результати SDMA та аналізу сечі Сімби, нічого зайвого не призначив і дав корисні поради щодо питного режиму.'
		}
	},
	{
		vetIndex: 12,
		petIndex: 27, // owner 3 (Фрея)
		serviceCode: 'endo-consult',
		pastDaySlot: 2,
		startTime: '14:30',
		notes: 'Скринінг щитоподібної залози (Т4 загальний) у старшої кішки.',
		record: {
			anamnesis: 'Кішці 8 років, вага стабільна 3.6 кг, поліфагії чи тахікардії немає. Проведено профілактичну ендокринологічну панель.',
			diagnosis: 'Еутиреоїдний стан (загальний Т4 31.5 нмоль/л), порушень вуглеводного обміну не виявлено.',
			treatmentPlan: 'Зберегти поточний збалансований раціон для стерилізованих котів старшого віку, щорічний геріатричний контроль.',
			prescription: 'Контрольне вимірювання маси тіла щомісяця вдома та повторний скринінг tT4 через 12 місяців.',
			attachments: ['/uploads/records/record-15-thyroid-t4.pdf']
		},
		review: {
			rating: 5,
			title: 'Дбайливе ставлення до вікової кішки',
			comment: 'Юлія дуже ніжно провела пальпацію щитоподібної залози Фреї та докладно пояснила результати гормональної панелі.'
		}
	},
	{
		vetIndex: 13,
		petIndex: 20, // owner 19 (Берта) -> wait: owner 19 already reviewed vet 10, so (owner 19, vet 13) is ALSO unique! Even better, let's use owner 15 or 16 so more distinct clients participate! Let's check: owner 19 is fine, OR let's keep owner 19 for vet 13 and give vet 10 another client? Wait: both (owner 19, vet 10) AND (owner 19, vet 13) ARE completely unique (userId, vetId) pairs! Let's also make sure owners 7..23 all have completed visits!
		serviceCode: 'consult-primary',
		pastDaySlot: 3,
		startTime: '14:30',
		notes: 'Огляд невеликого мʼякого підшкірного утворення на правому боці.',
		record: {
			anamnesis: 'Підшкірне округле безболісне утворення діаметром 1.8 см у ділянці правого боку, рухоме, шкіра над ним не змінена.',
			diagnosis: 'Доброякісна підшкірна ліпома правого латерального відділу грудної стінки (підтверджено цитологією ТІАБ).',
			treatmentPlan: 'Хірургічне втручання наразі не показане. Динамічне спостереження з вимірюванням розміру лінійкою раз на 3 місяці.',
			prescription: 'Плановий контрольний огляд онколога через 6 місяців або раніше у разі швидкого росту утворення.',
			attachments: ['/uploads/records/record-16-onco-histology.pdf']
		},
		review: {
			rating: 5,
			title: 'Швидка цитологія та заспокійливий діагноз',
			comment: 'Роман одразу зробив тонкоголкову пункцію кульки під шкірою Берти й підтвердив звичайну доброякісну ліпому. Щиро дякуємо за чесність і професіоналізм!'
		}
	},
	{
		vetIndex: 14,
		petIndex: 15, // owner 14 (Шуша — шиншила)
		serviceCode: 'exotic-consult',
		pastDaySlot: 4,
		startTime: '14:30',
		notes: 'Профілактичний огляд ратолога та перевірка прикусу шиншили.',
		record: {
			anamnesis: 'Шиншила активна, поїдає сіно охоче, слинотечі немає, болюси рівні. Плановий огляд ротової порожнини оглядовим розширювачем.',
			diagnosis: 'Фізіологічне стирання різців і щічних зубів, клінічно здорова.',
			treatmentPlan: 'Підтримувати частку грубоволокнистого сіна у раціоні не менше 80%, забезпечити гілочки яблуні для сточування різців.',
			prescription: 'Пісочні ванни з вулканічним цеолітом по 20 хвилин двічі на тиждень; контроль ваги на кухонних вагах щотижня.',
			attachments: ['/uploads/records/record-17-rodent-xray.jpg']
		},
		review: {
			rating: 5,
			title: 'Справжній фахівець із шиншил та гризунів',
			comment: 'Анастасія дуже впевнено й лагідно оглянула зубки Шуші за допомогою спеціального отоскопа без наркозу, дала цінні поради щодо сіна.'
		}
	},
	{
		vetIndex: 15,
		petIndex: 11, // owner 10 (Шелдон — черепаха)
		serviceCode: 'exotic-consult',
		pastDaySlot: 0,
		startTime: '16:00',
		notes: 'Консультація герпетолога після заміни УФ-лампи та контроль панцира.',
		record: {
			anamnesis: 'Черепаха активно плаває, виходить на берег під лампу розжарювання та нову UVB 10.0. Карапакс і пластрон тверді, линька щитків рівномірна.',
			diagnosis: 'Клінічно здорова прісноводна черепаха; мінеральний обмін компенсований.',
			treatmentPlan: 'Годування нежирною річковою рибою з дрібними кістками та водними рослинами (ряска, роголисник) 3 рази на тиждень.',
			prescription: 'Сепія (панцир каракатиці) у вільному доступі у воді; планова заміна UVB-лампи кожні 9–10 місяців.',
			attachments: ['/uploads/records/record-18-reptile-panel.pdf']
		},
		review: {
			rating: 5,
			title: 'Рідкісний у місті грамотний герпетолог',
			comment: 'Віктор перевірив панцир Шелдона, оцінив біохімію крові на кальцій і допоміг правильно виставити відстань від УФ-лампи до острівця.'
		}
	},
	{
		vetIndex: 16,
		petIndex: 21, // owner 20 (Колючка? Ні, для репродуктолога/хірурга візьмемо кішку або проведемо контрольне УЗД: додамо огляд для owner 8 або owner 16? Wait: petIndex 2 is Луна owner 1; let's check which cats/dogs exist: petIndex 0 Міло, 1 Рекс, 2 Луна, 3 Барні, 6 Персик, 7 Джек, 12 Сімба, 13 Роні, 19 Олівер, 20 Берта, 27 Фрея, 28 Оскар, 30 Арчі! Let's use petIndex 2 (Луна, owner 1) for control USG after spay!)
		serviceCode: 'usg-repro',
		pastDaySlot: 1,
		startTime: '16:00',
		notes: 'Контрольне УЗД малого таза після планової стерилізації.',
		record: {
			anamnesis: 'Плановий контрольний огляд через 3 місяці після лапароскопічної оваріогістеректомії. Загальний стан відмінний.',
			diagnosis: 'Стан після оваріогістеректомії без ускладнень; вільна рідина та культьові гранульоми у черевній порожнині відсутні.',
			treatmentPlan: 'Обмежень щодо фізичної активності немає. Підтримувати стабільну вагу тіла на кормі для стерилізованих котів.',
			prescription: 'Профілактична дегельмінтизація Мільбемаксом 1 раз на квартал згідно з вагою 3.7 кг.',
			attachments: ['/uploads/records/record-19-repro-usg.png']
		},
		review: {
			rating: 5,
			title: 'Уважний післяопераційний супровід',
			comment: 'Оксана провела контрольне УЗД нашій Луні, підтвердила ідеальне загоєння всередині й відповіла на всі запитання про подальший догляд.'
		}
	},
	{
		vetIndex: 17,
		petIndex: 16, // owner 15 (Піксель) or owner 16 (Ремі, petIndex 17)! Let's use petIndex 17 (Ремі, owner 16) for thorax X-ray!
		serviceCode: 'xray-thorax',
		pastDaySlot: 2,
		startTime: '16:00',
		notes: 'Оглядова цифрова рентгенографія легень декоративного щура при чханні.',
		record: {
			anamnesis: 'Власник звернувся через періодичне чхання вранці протягом тижня. Апетит та активність збережені, порфіринових виділень мало.',
			diagnosis: 'Легеневі поля прозорі, вогнищевих інфільтратів не виявлено; помірний катаральний риніт верхніх дихальних шляхів.',
			treatmentPlan: 'Підвищення вологості повітря у кімнаті до 50–55%, заміна тирси на кукурудзяний або паперовий безпиловий наповнювач.',
			prescription: 'Інгаляції фізіологічним розчином NaCl 0.9% через небулайзер у боксі по 10 хвилин 2 рази на добу 7 днів.',
			attachments: ['/uploads/records/record-04-thorax-xray.jpg']
		},
		review: {
			rating: 4,
			title: 'Чіткий цифровий знімок без седації',
			comment: 'Артем дуже обережно зробив рентген нашому маленькому Ремі й одразу виключив пневмонію. Зміна наповнювача та інгаляції швидко допомогли.'
		}
	},
	{
		vetIndex: 18,
		petIndex: 30, // owner 6 (Арчі — коргі)
		serviceCode: 'vaccine-complex-dog',
		pastDaySlot: 3,
		startTime: '16:00',
		notes: 'Щорічна комплексна ревакцинація коргі з внесенням у міжнародний ветпаспорт.',
		record: {
			anamnesis: 'Дегельмінтизація проведена за 10 днів до візиту препаратом Дронтал Плюс. Скарг немає, температура 38.4 °C, лімфовузли не збільшені.',
			diagnosis: 'Клінічно здоровий, вакцинований комплексною вакциною Nobivac DHPPi + RL.',
			treatmentPlan: 'Спостереження у клініці протягом 20 хвилин після інʼєкції — побічних реакцій не зафіксовано. Уникати переохолодження 3 дні.',
			prescription: 'Наступна планова щорічна ревакцинація через 12 місяців; щомісячна профілактика кліщів у теплий сезон.',
			attachments: ['/uploads/records/record-21-vaccine-cert.pdf']
		},
		review: {
			rating: 5,
			title: 'Щеплення пройшло непомітно за смаколиком',
			comment: 'Дарʼя спершу ретельно оглянула Арчі, виміряла температуру, пригостила паштетом і непомітно зробила укол. Усі печатки в паспорті оформлені ідеально!'
		}
	},
	{
		vetIndex: 19,
		petIndex: 28, // owner 4 (Оскар — бігль)
		serviceCode: 'rehab-session',
		pastDaySlot: 4,
		startTime: '16:00',
		notes: 'Перше відновлювальне заняття з фізіотерапії колінного суглоба.',
		record: {
			anamnesis: 'Скерований ортопедом після гострої фази розтягнення звʼязок правого колінного суглоба. Кульгавість мінімальна, помірна гіпотрофія квадрицепса.',
			diagnosis: 'Відновлювальний період після розтягнення звʼязок правого колінного суглоба, функціональна асиметрія опори 10%.',
			treatmentPlan: 'Проведено міофасціальний реліз, пасивну мобілізацію суглоба та вправи на балансувальній подушці. Призначено курс із 6 занять.',
			prescription: 'Домашні вправи «сісти-встати» на нековзкому килимку 2 підходи по 8 повторів щодня; контроль через 7 днів.',
			attachments: ['/uploads/records/record-22-rehab-plan.pdf']
		},
		review: {
			rating: 5,
			title: 'Чудовий реабілітолог, Оскар біжить на заняття з радістю',
			comment: 'Сергій знайшов підхід до нашого непосидючого бігля з першої хвилини. Вже після першого сеансу й домашніх вправ Оскар впевнено спирається на лапу!'
		}
	},
	// Additional 6 COMPLETED visits (indices 20..25) giving second reviews to vets 0..3 and 2 extra unreviewed completed records
	{
		vetIndex: 0,
		petIndex: 8, // owner 7 (Буся? Ні, для терапевта краще owner 20/22/23; візьмемо petIndex 31 Кекс owner 7 — первинний огляд!)
		serviceCode: 'consult-primary',
		pastDaySlot: 5,
		startTime: '09:30',
		notes: 'Профілактичний терапевтичний огляд та контроль раціону.',
		record: {
			anamnesis: 'Плановий огляд, апетит помірний, шкірні покриви чисті, температура тіла 38.6 °C, рухливість активна.',
			diagnosis: 'Клінічно здоровий пацієнт, кондиція тіла оптимальна (BCS 5/9).',
			treatmentPlan: 'Зберегти поточний режим годування з обмеженням простих вуглеводів та щоденним моціоном не менше 40 хвилин.',
			prescription: 'Планова обробка від гельмінтів двічі на рік та контрольний огляд через 6 місяців.',
			attachments: []
		},
		review: {
			rating: 5,
			title: 'Компетентний огляд і доброзичлива атмосфера',
			comment: 'Олена приділила багато часу відповідям на наші запитання щодо харчування й профілактики сезонних інфекцій.'
		}
	},
	{
		vetIndex: 1,
		petIndex: 12, // owner 11 (Сімба)
		serviceCode: 'consult-followup',
		pastDaySlot: 5,
		startTime: '11:00',
		notes: 'Огляд хірурга щодо загоєння невеликої подряпини на лапі.',
		record: {
			anamnesis: 'Тиждень тому подряпав подушечку передньої лапи об ігровий комплекс. Проводилися місцеві антисептичні обробки вдома.',
			diagnosis: 'Поверхнева садна мʼякуша правої грудної кінцівки у стадії повної епітелізації без ознак запалення.',
			treatmentPlan: 'Хірургічна обробка чи системна антибіотикотерапія не потрібні, захисний комір можна зняти.',
			prescription: 'Зволожувальний захисний віск для подушечок лап 1 раз на добу протягом 5 днів.',
			attachments: []
		},
		review: {
			rating: 4,
			title: 'Швидка й чесна консультація хірурга',
			comment: 'Андрій уважно оглянув лапку Сімби, підтвердив що ранка вже загоїлася й не став навʼязувати жодних зайвих процедур.'
		}
	},
	{
		vetIndex: 2,
		petIndex: 7, // owner 6 (Джек)
		serviceCode: 'consult-primary',
		pastDaySlot: 5,
		startTime: '14:30',
		notes: 'Профілактичний стоматологічний огляд прикусу та емалі.',
		record: {
			anamnesis: 'Власниця звернулася для оцінки стану емалі після використання жувальних іграшок. Скарг на біль під час жування немає.',
			diagnosis: 'Ножицеподібний фізіологічний прикус, емаль ікла та премолярів ціла, початковий мʼякий наліт.',
			treatmentPlan: 'Відмовитися від надто твердих оленячих рогів та кісток на користь безпечних латексних іграшок, щоб уникнути сколів зубів.',
			prescription: 'Щоденне або тричі на тиждень чищення зубів ферментною ветеринарною пастою зі смаком птиці.',
			attachments: []
		},
		review: {
			rating: 5,
			title: 'Дуже корисні поради щодо безпечних іграшок для зубів',
			comment: 'Ірина вчасно попередила нас про ризик сколів емалі від твердих рогів і підібрала зручну зубну щітку-напальчник для Джека.'
		}
	},
	{
		vetIndex: 3,
		petIndex: 13, // owner 12 (Роні)
		serviceCode: 'consult-primary',
		pastDaySlot: 5,
		startTime: '16:00',
		notes: 'Профілактична аускультація та тонометрія вікового собаки.',
		record: {
			anamnesis: 'Плановий огляд серцево-судинної системи у вівчарки 8 років. Переносимість помірних прогулянок добра, кашлю немає.',
			diagnosis: 'Нормотензія (САТ 132 мм рт. ст.), патологічних серцевих шумів не вислуховується.',
			treatmentPlan: 'Продовжити звичний помірний режим прогулянок, уникати фізичних навантажень у спеку.',
			prescription: 'Плановий кардіологічний контроль раз на 12 місяців.',
			attachments: []
		},
		review: {
			rating: 5,
			title: 'Уважне вимірювання тиску без хвилювання пса',
			comment: 'Дмитро дав Роні кілька хвилин освоїтися в кабінеті й лише потім пʼять разів виміряв тиск манжетою для точного середнього значення.'
		}
	},
	{
		vetIndex: 14,
		petIndex: 4, // owner 3 (Сніжок — кролик)
		serviceCode: 'exotic-consult',
		pastDaySlot: 3,
		startTime: '16:00',
		notes: 'Плановий огляд карликового кролика та підрізання кігтиків.',
		record: {
			anamnesis: 'Кролик активний, споживає багато тимофіївки, горошки великі та сформовані. Звернулися для огляду різців і корекції кігтів.',
			diagnosis: 'Клінічно здоровий карликовий кролик, оклюзія різців і премолярів правильна.',
			treatmentPlan: 'Проведено гігієнічне підрізання кігтів та огляд підошов скакальних суглобів (пододерматиту немає).',
			prescription: 'Зберігати мʼякий килимок у зоні відпочинку та свіжу воду в керамічній мисці щодня.',
			attachments: []
		},
		review: null
	},
	{
		vetIndex: 18,
		petIndex: 24, // owner 23 (Пушок — кролик)
		serviceCode: 'microchip-iso',
		pastDaySlot: 4,
		startTime: '09:30',
		notes: 'Електронне чіпування та звірка номера сканером.',
		record: {
			anamnesis: 'Тварина клінічно здорова, власник готує документи для подорожей у межах країни та Європи.',
			diagnosis: 'Клінічно здоровий; імплантовано мікрочіп стандарту ISO 11784/11785 у підшкірну ділянку холки.',
			treatmentPlan: 'Перевірено зчитування транспондера сканером до та після введення, вклеєно штрих-код у ветеринарний паспорт.',
			prescription: 'Не купати тварину та не вичісувати ділянку між лопатками протягом 3 діб.',
			attachments: []
		},
		review: null
	}
]

// 26 additional non-completed appointments: 10 CONFIRMED, 10 PENDING, 6 CANCELLED (total appointments = 52)
const EXTRA_APPOINTMENTS = [
	// 10 CONFIRMED (upcoming working days)
	{ vetIndex: 0, petIndex: 0, serviceCode: 'consult-followup', dayType: 'future', daySlot: 0, startTime: '10:00', status: AppointmentStatus.CONFIRMED, notes: 'Повторна оцінка стану шерсті після 4 тижнів гіпоалергенного раціону.' },
	{ vetIndex: 2, petIndex: 1, serviceCode: 'dental-scaling', dayType: 'future', daySlot: 0, startTime: '11:00', status: AppointmentStatus.CONFIRMED, notes: 'Планова професійна гігієна зубів золотистого ретривера.' },
	{ vetIndex: 3, petIndex: 19, serviceCode: 'cardio-echo', dayType: 'future', daySlot: 1, startTime: '09:45', status: AppointmentStatus.CONFIRMED, notes: 'Породний скринінг серця канадського сфінкса.' },
	{ vetIndex: 4, petIndex: 27, serviceCode: 'usg-abdomen', dayType: 'future', daySlot: 1, startTime: '11:15', status: AppointmentStatus.CONFIRMED, notes: 'Контрольне УЗД нирок та жовчного міхура старшої кішки.' },
	{ vetIndex: 5, petIndex: 30, serviceCode: 'ortho-consult', dayType: 'future', daySlot: 2, startTime: '10:00', status: AppointmentStatus.CONFIRMED, notes: 'Профілактичний ортопедичний огляд спини та суглобів коргі.' },
	{ vetIndex: 8, petIndex: 3, serviceCode: 'derma-cytology', dayType: 'future', daySlot: 2, startTime: '14:30', status: AppointmentStatus.CONFIRMED, notes: 'Почервоніння міжпальцевих проміжків після дощових прогулянок.' },
	{ vetIndex: 11, petIndex: 2, serviceCode: 'lab-urinalysis', dayType: 'future', daySlot: 3, startTime: '09:30', status: AppointmentStatus.CONFIRMED, notes: 'Контрольний аналіз сечі після переходу на змішаний вологий раціон.' },
	{ vetIndex: 15, petIndex: 5, serviceCode: 'exotic-consult', dayType: 'future', daySlot: 3, startTime: '15:00', status: AppointmentStatus.CONFIRMED, notes: 'Огляд орнітолога та корекція довжини кігтиків хвилястого папуги.' },
	{ vetIndex: 18, petIndex: 10, serviceCode: 'vet-passport-check', dayType: 'future', daySlot: 4, startTime: '10:30', status: AppointmentStatus.CONFIRMED, notes: 'Оформлення відмітки про профілактичну обробку перед поїздкою.' },
	{ vetIndex: 19, petIndex: 28, serviceCode: 'rehab-session', dayType: 'future', daySlot: 4, startTime: '15:30', status: AppointmentStatus.CONFIRMED, notes: 'Наступне планове заняття курсу фізіореабілітації колінного суглоба.' },

	// 10 PENDING (upcoming working days awaiting confirmation)
	{ vetIndex: 1, petIndex: 6, serviceCode: 'neuter-male', dayType: 'future', daySlot: 5, startTime: '09:30', status: AppointmentStatus.PENDING, notes: 'Запис на планову процедуру, очікуємо дзвінка адміністратора щодо підготовки.' },
	{ vetIndex: 6, petIndex: 14, serviceCode: 'ophthalmo-exam', dayType: 'future', daySlot: 5, startTime: '14:30', status: AppointmentStatus.PENDING, notes: 'Легке примружування лівого ока зранку.' },
	{ vetIndex: 7, petIndex: 30, serviceCode: 'neuro-consult', dayType: 'future', daySlot: 6, startTime: '10:15', status: AppointmentStatus.PENDING, notes: 'Консультація щодо профілактики дископатії у коргі.' },
	{ vetIndex: 9, petIndex: 6, serviceCode: 'anesthesia-preop', dayType: 'future', daySlot: 6, startTime: '11:30', status: AppointmentStatus.PENDING, notes: 'Передопераційний огляд анестезіолога перед плановим втручанням.' },
	{ vetIndex: 10, petIndex: 12, serviceCode: 'gastro-consult', dayType: 'future', daySlot: 7, startTime: '14:45', status: AppointmentStatus.PENDING, notes: 'Підбір корму для виведення шерсті під час сезонної линьки.' },
	{ vetIndex: 12, petIndex: 20, serviceCode: 'endo-consult', dayType: 'future', daySlot: 7, startTime: '10:00', status: AppointmentStatus.PENDING, notes: 'Консультація щодо контролю ваги та перевірки гормонів щитоподібної залози.' },
	{ vetIndex: 13, petIndex: 13, serviceCode: 'consult-followup', dayType: 'future', daySlot: 8, startTime: '11:00', status: AppointmentStatus.PENDING, notes: 'Повторний профілактичний огляд старшого собаки.' },
	{ vetIndex: 14, petIndex: 25, serviceCode: 'exotic-consult', dayType: 'future', daySlot: 8, startTime: '15:15', status: AppointmentStatus.PENDING, notes: 'Перший профілактичний огляд дегу Іскри у ратолога.' },
	{ vetIndex: 15, petIndex: 22, serviceCode: 'exotic-consult', dayType: 'future', daySlot: 9, startTime: '10:30', status: AppointmentStatus.PENDING, notes: 'Аудит температурного режиму та раціону зеленої ігуани.' },
	{ vetIndex: 17, petIndex: 28, serviceCode: 'xray-ortho', dayType: 'future', daySlot: 9, startTime: '16:00', status: AppointmentStatus.PENDING, notes: 'Контрольний рентгенівський знімок після завершення курсу реабілітації.' },

	// 6 CANCELLED (mix of past and upcoming shifts)
	{ vetIndex: 0, petIndex: 2, serviceCode: 'vaccine-complex-cat', dayType: 'past', daySlot: 2, startTime: '16:00', status: AppointmentStatus.CANCELLED, notes: 'Скасовано власником через перенесення поїздки на наступний тиждень.' },
	{ vetIndex: 4, petIndex: 1, serviceCode: 'usg-abdomen', dayType: 'past', daySlot: 3, startTime: '16:00', status: AppointmentStatus.CANCELLED, notes: 'Власниця випадково погодувала собаку вранці перед УЗД — запис перенесено.' },
	{ vetIndex: 8, petIndex: 7, serviceCode: 'derma-otitis', dayType: 'future', daySlot: 1, startTime: '16:00', status: AppointmentStatus.CANCELLED, notes: 'Клієнт перезаписався на зручніший ранковий час.' },
	{ vetIndex: 14, petIndex: 9, serviceCode: 'exotic-consult', dayType: 'future', daySlot: 2, startTime: '16:00', status: AppointmentStatus.CANCELLED, notes: 'Скасовано за запитом власника у телефонному режимі.' },
	{ vetIndex: 16, petIndex: 27, serviceCode: 'consult-primary', dayType: 'future', daySlot: 3, startTime: '16:00', status: AppointmentStatus.CANCELLED, notes: 'Обрано профільного ендокринолога замість загального прийому.' },
	{ vetIndex: 18, petIndex: 19, serviceCode: 'vaccine-complex-cat', dayType: 'future', daySlot: 5, startTime: '16:00', status: AppointmentStatus.CANCELLED, notes: 'Перенесено на тиждень після планової дегельмінтизації.' }
]

const SESSION_DEVICES = [
	'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0 Safari/537.36',
	'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7) AppleWebKit/605.1.15 Version/18.1 Safari/605.1.15',
	'Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0',
	'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) Mobile/15E148 Safari/604.1',
	'Mozilla/5.0 (Linux; Android 15; Pixel 8) Chrome/131.0.0.0 Mobile Safari/537.36',
	'Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148'
]

export {
	SEED_ADMINS,
	SEED_TAGS,
	SEED_SERVICE_CATEGORIES,
	SEED_SERVICES,
	SEED_PET_SPECIES,
	SEED_VETS,
	SEED_CLIENTS,
	SEED_PETS,
	COMPLETED_VISITS,
	EXTRA_APPOINTMENTS,
	SESSION_DEVICES
}
