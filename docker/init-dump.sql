--
-- PostgreSQL database dump
--


-- Dumped from database version 16.15
-- Dumped by pg_dump version 16.15

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public.veterinarians DROP CONSTRAINT IF EXISTS "veterinarians_userId_fkey";
ALTER TABLE IF EXISTS ONLY public.vet_tags DROP CONSTRAINT IF EXISTS "vet_tags_vetId_fkey";
ALTER TABLE IF EXISTS ONLY public.vet_tags DROP CONSTRAINT IF EXISTS "vet_tags_tagId_fkey";
ALTER TABLE IF EXISTS ONLY public.vet_services DROP CONSTRAINT IF EXISTS "vet_services_vetId_fkey";
ALTER TABLE IF EXISTS ONLY public.vet_services DROP CONSTRAINT IF EXISTS "vet_services_serviceId_fkey";
ALTER TABLE IF EXISTS ONLY public.sessions DROP CONSTRAINT IF EXISTS "sessions_userId_fkey";
ALTER TABLE IF EXISTS ONLY public.services DROP CONSTRAINT IF EXISTS services_category_id_fkey;
ALTER TABLE IF EXISTS ONLY public.schedules DROP CONSTRAINT IF EXISTS "schedules_vetId_fkey";
ALTER TABLE IF EXISTS ONLY public.reviews DROP CONSTRAINT IF EXISTS "reviews_vetId_fkey";
ALTER TABLE IF EXISTS ONLY public.reviews DROP CONSTRAINT IF EXISTS "reviews_userId_fkey";
ALTER TABLE IF EXISTS ONLY public.pets DROP CONSTRAINT IF EXISTS pets_species_id_fkey;
ALTER TABLE IF EXISTS ONLY public.pets DROP CONSTRAINT IF EXISTS "pets_ownerId_fkey";
ALTER TABLE IF EXISTS ONLY public.medical_records DROP CONSTRAINT IF EXISTS "medical_records_vetId_fkey";
ALTER TABLE IF EXISTS ONLY public.medical_records DROP CONSTRAINT IF EXISTS "medical_records_petId_fkey";
ALTER TABLE IF EXISTS ONLY public.medical_records DROP CONSTRAINT IF EXISTS "medical_records_appointmentId_fkey";
ALTER TABLE IF EXISTS ONLY public.appointments DROP CONSTRAINT IF EXISTS "appointments_vetId_fkey";
ALTER TABLE IF EXISTS ONLY public.appointments DROP CONSTRAINT IF EXISTS "appointments_serviceId_fkey";
ALTER TABLE IF EXISTS ONLY public.appointments DROP CONSTRAINT IF EXISTS "appointments_petId_fkey";
DROP INDEX IF EXISTS public.users_email_key;
DROP INDEX IF EXISTS public.tags_name_key;
DROP INDEX IF EXISTS public.sessions_token_key;
DROP INDEX IF EXISTS public.service_categories_name_key;
DROP INDEX IF EXISTS public."schedules_vetId_date_key";
DROP INDEX IF EXISTS public."reviews_userId_vetId_key";
DROP INDEX IF EXISTS public."pets_microchipNumber_key";
DROP INDEX IF EXISTS public.pet_species_name_key;
DROP INDEX IF EXISTS public.pet_species_code_key;
DROP INDEX IF EXISTS public."medical_records_appointmentId_key";
ALTER TABLE IF EXISTS ONLY public.veterinarians DROP CONSTRAINT IF EXISTS veterinarians_pkey;
ALTER TABLE IF EXISTS ONLY public.vet_tags DROP CONSTRAINT IF EXISTS vet_tags_pkey;
ALTER TABLE IF EXISTS ONLY public.vet_services DROP CONSTRAINT IF EXISTS vet_services_pkey;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_pkey;
ALTER TABLE IF EXISTS ONLY public.tags DROP CONSTRAINT IF EXISTS tags_pkey;
ALTER TABLE IF EXISTS ONLY public.sessions DROP CONSTRAINT IF EXISTS sessions_pkey;
ALTER TABLE IF EXISTS ONLY public.services DROP CONSTRAINT IF EXISTS services_pkey;
ALTER TABLE IF EXISTS ONLY public.service_categories DROP CONSTRAINT IF EXISTS service_categories_pkey;
ALTER TABLE IF EXISTS ONLY public.schedules DROP CONSTRAINT IF EXISTS schedules_pkey;
ALTER TABLE IF EXISTS ONLY public.reviews DROP CONSTRAINT IF EXISTS reviews_pkey;
ALTER TABLE IF EXISTS ONLY public.pets DROP CONSTRAINT IF EXISTS pets_pkey;
ALTER TABLE IF EXISTS ONLY public.pet_species DROP CONSTRAINT IF EXISTS pet_species_pkey;
ALTER TABLE IF EXISTS ONLY public.medical_records DROP CONSTRAINT IF EXISTS medical_records_pkey;
ALTER TABLE IF EXISTS ONLY public.appointments DROP CONSTRAINT IF EXISTS appointments_pkey;
ALTER TABLE IF EXISTS ONLY public._prisma_migrations DROP CONSTRAINT IF EXISTS _prisma_migrations_pkey;
DROP TABLE IF EXISTS public.veterinarians;
DROP TABLE IF EXISTS public.vet_tags;
DROP TABLE IF EXISTS public.vet_services;
DROP TABLE IF EXISTS public.users;
DROP TABLE IF EXISTS public.tags;
DROP TABLE IF EXISTS public.sessions;
DROP TABLE IF EXISTS public.services;
DROP TABLE IF EXISTS public.service_categories;
DROP TABLE IF EXISTS public.schedules;
DROP TABLE IF EXISTS public.reviews;
DROP TABLE IF EXISTS public.pets;
DROP TABLE IF EXISTS public.pet_species;
DROP TABLE IF EXISTS public.medical_records;
DROP TABLE IF EXISTS public.appointments;
DROP TABLE IF EXISTS public._prisma_migrations;
DROP TYPE IF EXISTS public."Role";
DROP TYPE IF EXISTS public."Gender";
DROP TYPE IF EXISTS public."AppointmentStatus";
--
-- Name: AppointmentStatus; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."AppointmentStatus" AS ENUM (
    'PENDING',
    'CONFIRMED',
    'COMPLETED',
    'CANCELLED'
);


--
-- Name: Gender; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."Gender" AS ENUM (
    'MALE',
    'FEMALE',
    'OTHER'
);


--
-- Name: Role; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public."Role" AS ENUM (
    'CLIENT',
    'VET',
    'ADMIN'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


--
-- Name: appointments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.appointments (
    id text NOT NULL,
    "petId" text NOT NULL,
    "vetId" text NOT NULL,
    "serviceId" text NOT NULL,
    date date NOT NULL,
    "startTime" text NOT NULL,
    "endTime" text NOT NULL,
    status public."AppointmentStatus" DEFAULT 'PENDING'::public."AppointmentStatus" NOT NULL,
    notes text
);


--
-- Name: medical_records; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.medical_records (
    id text NOT NULL,
    "appointmentId" text NOT NULL,
    "petId" text NOT NULL,
    "vetId" text NOT NULL,
    anamnesis text,
    diagnosis text NOT NULL,
    "treatmentPlan" text,
    prescription text,
    attachments text[] DEFAULT ARRAY[]::text[]
);


--
-- Name: pet_species; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pet_species (
    id text NOT NULL,
    code text NOT NULL,
    name text NOT NULL
);


--
-- Name: pets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pets (
    id text NOT NULL,
    "ownerId" text NOT NULL,
    name text NOT NULL,
    breed text,
    gender public."Gender" NOT NULL,
    "birthDate" timestamp(3) without time zone,
    weight double precision,
    "microchipNumber" text,
    "additionalData" text,
    "photoUrl" text,
    species_id text NOT NULL
);


--
-- Name: reviews; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.reviews (
    id text NOT NULL,
    "userId" text NOT NULL,
    "vetId" text NOT NULL,
    rating integer DEFAULT 5 NOT NULL,
    title text,
    comment text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    service_ids text[] DEFAULT ARRAY[]::text[],
    updated_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: schedules; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.schedules (
    id text NOT NULL,
    "vetId" text NOT NULL,
    "startTime" text NOT NULL,
    "endTime" text NOT NULL,
    "breakStart" text,
    "breakEnd" text,
    date date NOT NULL
);


--
-- Name: service_categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.service_categories (
    id text NOT NULL,
    name text NOT NULL,
    color text DEFAULT '#1E3F35'::text
);


--
-- Name: services; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.services (
    id text NOT NULL,
    title text NOT NULL,
    description text,
    price numeric(10,2) NOT NULL,
    "durationMinutes" integer DEFAULT 30 NOT NULL,
    category_id text NOT NULL
);


--
-- Name: sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sessions (
    id text NOT NULL,
    "userId" text NOT NULL,
    token text NOT NULL,
    device text,
    "expiresAt" timestamp(3) without time zone NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: tags; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tags (
    id text NOT NULL,
    name text NOT NULL,
    color text DEFAULT '#3B82F6'::text
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id text NOT NULL,
    "firstName" text NOT NULL,
    "lastName" text NOT NULL,
    email text NOT NULL,
    "passwordHash" text NOT NULL,
    phone text,
    gender public."Gender",
    "birthDate" timestamp(3) without time zone,
    role public."Role" DEFAULT 'CLIENT'::public."Role" NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- Name: vet_services; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.vet_services (
    "vetId" text NOT NULL,
    "serviceId" text NOT NULL
);


--
-- Name: vet_tags; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.vet_tags (
    "vetId" text NOT NULL,
    "tagId" text NOT NULL
);


--
-- Name: veterinarians; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.veterinarians (
    "userId" text NOT NULL,
    specialization text NOT NULL,
    "hireDate" timestamp(3) without time zone,
    bio text,
    "photoUrl" text,
    rating double precision DEFAULT 0.0 NOT NULL
);


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
1e6fa329-dbcc-49f1-be63-b057e49e7bca	50f491415e13e2627056630cce18f7c2c1fc57d9a70ec6ded9adc871d56560a8	2026-11-02 14:40:49.499095+00	20261102144049_init	\N	\N	2026-11-02 14:40:49.32304+00	1
1753e000-cae6-43cd-a59e-7bf8556c84a2	b22ae859e79e7d3bf83496030a00e307de7743e5368b4abd885b82cce43e67bb	2026-11-03 17:11:36.462905+00	20261103171136_add_sessions	\N	\N	2026-11-03 17:11:36.428044+00	1
c1a5605a-1e65-4961-9a6c-28d29299a5df	24e0d92a5ce689273656ee2c1f8bae961ecb849458776b7ea94ec0fa1e9c674d	2026-11-10 09:26:59.464421+00	20261110092659_add_pet_photo	\N	\N	2026-11-10 09:26:59.454057+00	1
b8e5a79f-6c1b-4245-b795-7cc7cc6d80f2	b639f2b1d260d7c7f9f7bb096f9248292b2c9ecc1221d257e181710e5f9b9cdf	2026-11-16 07:33:56.284438+00	20261116073356_add_unique_vet_schedule_day	\N	\N	2026-11-16 07:33:56.269846+00	1
8183023a-4a7c-4926-8614-767befc32e6c	c9ff611e92b4b870d4e5c9151d4034d6ac08fa256cd18c1670639d2f52c5d5a6	2026-11-18 08:25:57.179852+00	20261118082500_switch_schedule_to_date	\N	\N	2026-11-18 08:25:57.149016+00	1
1eb31daa-14dd-43ae-a49c-b1d5c1fdc522	ddaf89e66aa20497b1c6aed7067af3904e7ecb29afdf93e36feef5ab371be6d8	2026-11-22 12:07:31.399108+00	20261122120700_update_reviews_unique_and_services	\N	\N	2026-11-22 12:07:31.378109+00	1
eaa8eede-0cd8-4b84-8c4a-19e4392bad34	a43b9127b00f9f832952d0920b2fa981e80d41b02583f26955734976796ea8fc	2026-12-17 09:10:50.841851+00	20261217091000_add_service_categories	\N	\N	2026-12-17 09:10:50.802076+00	1
3035465b-de9c-4fa8-9d0c-036cf9bbc791	89c224144b27c98fc170b67d05d79dce8662d6870745081be309ff3117c26159	2026-12-19 17:47:52.299139+00	20261219174600_add_pet_species	\N	\N	2026-12-19 17:47:52.250704+00	1
\.


--
-- Data for Name: appointments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.appointments (id, "petId", "vetId", "serviceId", date, "startTime", "endTime", status, notes) FROM stdin;
8b3c90e1-0b15-4812-9548-3f9a2ff6c37e	fadb0f29-b4a9-4180-8fef-df722ff6796a	c4cb3a71-df86-4a5a-948c-a74b436f186b	15e81908-bbba-4c34-b26d-4b8b6d85e2c0	2026-12-15	09:30	10:00	COMPLETED	Плановий щорічний чекап та контроль еозинофілів на гіпоалергенному кормі.
fd605eb0-03ac-4044-88eb-1c09d5662fea	7a10dd02-a514-4acb-ad11-20aec747abcc	9200ecef-bd06-40f1-8316-5c922da4636a	459c24e7-a5c3-4f99-8c65-90b20ff83e73	2026-12-16	09:30	10:30	COMPLETED	Планове видалення поверхневої папіломи у ділянці лівої лопатки.
d0d84ec2-1f20-4d3e-a165-a00ff30b1cac	9983f355-ba6f-4546-951b-59fd58891ac0	bd075ac4-2185-4939-ab5f-d1b65749e678	b6d5ed86-88fd-437d-9d63-9accad286f6a	2026-12-17	09:30	10:30	COMPLETED	Неприємний запах із пащі та наліт на премолярах.
d1496684-d62a-4837-9155-a8fd137134b0	009a8295-c01c-470e-bc45-0866f1a1bc0c	8abe4f2f-2676-43bb-8753-e16deb4bebd4	1cd5d133-62a9-495b-b262-72393278fc31	2026-12-18	09:30	10:15	COMPLETED	Щорічний породний кардіоскринінг мейн-куна.
5d21fa60-c6ac-41d3-a082-fa47f7eef5e8	a93f6e6f-10b6-4efe-8618-e65b267038f6	99b81427-7278-4d8f-a3f4-45b9cf773e8f	a8bf616f-d475-4da0-839c-2d0ffeae867e	2026-12-19	09:30	10:15	COMPLETED	Планове УЗД органів черевної порожнини та сечового міхура.
2d6977e0-89df-47be-ac5a-75a4a7ca433c	47f97f4a-ceed-4c98-b074-a4f5d97b0176	b68037ae-a2d7-4d63-8896-2fb033ee2f71	2f47d406-9157-4d71-9449-99530b9d5a9b	2026-12-15	11:00	11:45	COMPLETED	Легка кульгавість на праву тазову кінцівку після стрибка за мʼячем.
4326ad5c-3a19-4740-a799-2cbf54aca4bf	fd6b18c1-50e5-4a6c-8a31-76ecd357d314	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	119c9017-b8c9-4696-bc18-444b34b1e086	2026-12-16	11:00	11:45	COMPLETED	Почервоніння конʼюнктиви та сльозотеча після прогулянки в полі.
a38caf03-4f16-44d7-9396-2d4fcfa6d5b1	8033c022-3056-4250-808a-b609d70598c5	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	f9940e87-e2da-47d5-bff2-de17482b25a0	2026-12-17	11:00	11:45	COMPLETED	Скованість тазових кінцівок при підйомі сходами у вікового пса.
e301951c-1407-4f2b-8ce4-390611ec1a64	a3c7e6ed-7775-40f1-9103-37e286f74091	ccba9926-a466-46e5-b4cb-e2b094464c36	b70aba70-aae5-453b-ad94-da4726f34c2e	2026-12-18	11:00	11:30	COMPLETED	Надмірні темно-коричневі виділення у вухах сфінкса.
d50bad22-abe7-4e86-9333-7d253ddb2bfb	dbab16c4-9c5b-45eb-8efe-0abd90ec21dc	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	0563b208-6605-4935-b7e7-0cce814499c5	2026-12-19	11:00	11:30	COMPLETED	Передопераційний огляд перед плановою санацією та чіпуванням.
f19addf5-8b6c-407c-8413-ff06e5cab45a	05a994f9-f5a8-4768-90da-ab17bf7063b1	40560969-7271-4ae5-b526-6e8c6ebb2e35	cf0c6683-fc23-4454-95f9-01ca944f1420	2026-12-15	14:30	15:15	COMPLETED	Періодичне бурчання в животі та чутливе травлення після зміни корму.
52cd6031-01e5-4afb-b5a0-f97434235cc5	87e327b2-e772-4e37-8e76-90728a5fa576	57a74971-80e4-42d0-a66d-70872b013155	2db7ec2e-b723-4d42-acdf-80c2ab1f2fe8	2026-12-16	14:30	15:15	COMPLETED	Плановий нефрологічний контроль SDMA та загального аналізу сечі.
b6c371ae-567b-4e24-8569-f39b3479c40a	58e9107f-7368-4827-afa8-6186b5a0edc5	f77f0971-4488-459e-8c0c-b9631e47fab6	19feb005-0db1-496f-9e83-d9c22d608002	2026-12-17	14:30	15:15	COMPLETED	Скринінг щитоподібної залози (Т4 загальний) у старшої кішки.
d4547406-2815-4611-97cd-a242b197f678	4acebd33-4cb2-4238-9232-b28bf31ad2fb	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	255b2198-72fc-4f35-b42e-f351a965d956	2026-12-18	14:30	15:00	COMPLETED	Огляд невеликого мʼякого підшкірного утворення на правому боці.
dbebeedc-781d-474e-95a2-7aa71427ec0a	393f48f8-a758-45a1-a596-98b698e43a35	68912f25-bfed-41f4-824f-79b83d6d9577	74ff113a-df18-4c9e-b22a-21b3a8463d9e	2026-12-19	14:30	15:15	COMPLETED	Профілактичний огляд ратолога та перевірка прикусу шиншили.
08f34b60-e297-44bd-8492-971b4cf36ac9	9e494b76-3056-49b0-bdaa-e440b45269ae	7263af6b-8020-4734-b992-8116c4bfa45a	74ff113a-df18-4c9e-b22a-21b3a8463d9e	2026-12-15	16:00	16:45	COMPLETED	Консультація герпетолога після заміни УФ-лампи та контроль панцира.
19eab619-c632-4f40-9efa-ba1d0300dc3a	bee74f1d-a645-4be4-b496-9b59a8e9a654	8156db97-7ff6-4caa-a558-b62ae7e80034	f7654149-e7af-471c-a63f-78e60783a45f	2026-12-16	16:00	16:30	COMPLETED	Контрольне УЗД малого таза після планової стерилізації.
146855be-588b-4a2a-bff2-1eb256f4b5fa	001a6cba-77f1-4888-8204-f4100c7d9b68	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	ad1a5318-5c8c-4f4e-b895-8ebb0acd01f2	2026-12-17	16:00	16:30	COMPLETED	Оглядова цифрова рентгенографія легень декоративного щура при чханні.
63c9c3a8-d30e-40eb-a859-801443a31433	6d32b6fd-2c0d-450b-ba7d-2e9cc43a7849	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	29c6bb9a-f97e-40b7-afeb-e0dc67c9401a	2026-12-18	16:00	16:30	COMPLETED	Щорічна комплексна ревакцинація коргі з внесенням у міжнародний ветпаспорт.
66a8c339-d9a1-4b32-95fd-e0c17c4cd244	47f97f4a-ceed-4c98-b074-a4f5d97b0176	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	e17bc031-ee6e-4f2b-a60d-e1c517e39a43	2026-12-19	16:00	16:45	COMPLETED	Перше відновлювальне заняття з фізіотерапії колінного суглоба.
e78bd8ac-1abf-4b68-9288-8d3896a5c6f6	05a994f9-f5a8-4768-90da-ab17bf7063b1	c4cb3a71-df86-4a5a-948c-a74b436f186b	255b2198-72fc-4f35-b42e-f351a965d956	2026-12-21	09:30	10:00	COMPLETED	Профілактичний терапевтичний огляд та контроль раціону.
2757b0cc-2891-4f6d-874b-7d8fb41186fb	87e327b2-e772-4e37-8e76-90728a5fa576	9200ecef-bd06-40f1-8316-5c922da4636a	81a587c9-dcb8-4849-bed6-2eefa9990ebc	2026-12-21	11:00	11:15	COMPLETED	Огляд хірурга щодо загоєння невеликої подряпини на лапі.
3e6ca174-01b2-40e2-bf59-0f04256b8ec3	fd6b18c1-50e5-4a6c-8a31-76ecd357d314	bd075ac4-2185-4939-ab5f-d1b65749e678	255b2198-72fc-4f35-b42e-f351a965d956	2026-12-21	14:30	15:00	COMPLETED	Профілактичний стоматологічний огляд прикусу та емалі.
9b8b6e87-dd7a-4fa1-b174-fea86b947364	8033c022-3056-4250-808a-b609d70598c5	8abe4f2f-2676-43bb-8753-e16deb4bebd4	255b2198-72fc-4f35-b42e-f351a965d956	2026-12-21	16:00	16:30	COMPLETED	Профілактична аускультація та тонометрія вікового собаки.
1263f992-f1f6-495e-8c52-3841dd3ed416	915353b8-8619-483e-9a83-fdd7c9a405c8	68912f25-bfed-41f4-824f-79b83d6d9577	74ff113a-df18-4c9e-b22a-21b3a8463d9e	2026-12-18	16:00	16:45	COMPLETED	Плановий огляд карликового кролика та підрізання кігтиків.
eefc1356-d3a8-4daa-b0f1-10b0004a2ab7	c46fbc0c-c546-40c7-8503-b7f8ae901b55	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	c5dce38e-122c-4a64-8b1e-0f18f12bee30	2026-12-19	09:30	09:45	COMPLETED	Електронне чіпування та звірка номера сканером.
a80350c6-f7e0-4dc3-a596-c930044ff616	fadb0f29-b4a9-4180-8fef-df722ff6796a	c4cb3a71-df86-4a5a-948c-a74b436f186b	81a587c9-dcb8-4849-bed6-2eefa9990ebc	2026-12-23	10:00	10:15	CONFIRMED	Повторна оцінка стану шерсті після 4 тижнів гіпоалергенного раціону.
3c84f45f-39a9-439c-8c61-55259effe163	7a10dd02-a514-4acb-ad11-20aec747abcc	bd075ac4-2185-4939-ab5f-d1b65749e678	b6d5ed86-88fd-437d-9d63-9accad286f6a	2026-12-23	11:00	12:00	CONFIRMED	Планова професійна гігієна зубів золотистого ретривера.
ae75778a-d251-421f-b8ad-6dc4b9b5af67	a3c7e6ed-7775-40f1-9103-37e286f74091	8abe4f2f-2676-43bb-8753-e16deb4bebd4	1cd5d133-62a9-495b-b262-72393278fc31	2026-12-24	09:45	10:30	CONFIRMED	Породний скринінг серця канадського сфінкса.
3d570120-ec8d-4994-bb95-1dc3a3b58ff1	58e9107f-7368-4827-afa8-6186b5a0edc5	99b81427-7278-4d8f-a3f4-45b9cf773e8f	a8bf616f-d475-4da0-839c-2d0ffeae867e	2026-12-24	11:15	12:00	CONFIRMED	Контрольне УЗД нирок та жовчного міхура старшої кішки.
8db80625-478e-4969-8bab-b28d53d643b4	6d32b6fd-2c0d-450b-ba7d-2e9cc43a7849	b68037ae-a2d7-4d63-8896-2fb033ee2f71	2f47d406-9157-4d71-9449-99530b9d5a9b	2026-12-25	10:00	10:45	CONFIRMED	Профілактичний ортопедичний огляд спини та суглобів коргі.
08fe828d-e81a-42da-8ec7-61d30ec9cf0f	9983f355-ba6f-4546-951b-59fd58891ac0	ccba9926-a466-46e5-b4cb-e2b094464c36	3c6ef217-d3f7-4b3a-87e6-d63ad1507810	2026-12-25	14:30	15:15	CONFIRMED	Почервоніння міжпальцевих проміжків після дощових прогулянок.
d21540fb-cc7f-4ed5-955f-03e3e5705be7	a93f6e6f-10b6-4efe-8618-e65b267038f6	57a74971-80e4-42d0-a66d-70872b013155	735813b2-287c-479c-a399-d82ea8634382	2026-12-26	09:30	09:45	CONFIRMED	Контрольний аналіз сечі після переходу на змішаний вологий раціон.
d1546426-4b56-484f-90a4-e1585e82d270	b70ed722-214b-4c9e-89ae-b91b85d30ab6	7263af6b-8020-4734-b992-8116c4bfa45a	74ff113a-df18-4c9e-b22a-21b3a8463d9e	2026-12-26	15:00	15:45	CONFIRMED	Огляд орнітолога та корекція довжини кігтиків хвилястого папуги.
6b2a2327-299e-44f1-bcd7-be0c683e2685	22ce3985-abd5-4294-9113-1febd76cfed8	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	347629d4-183b-4e0b-aaea-3b24343edead	2026-12-28	10:30	11:00	CONFIRMED	Оформлення відмітки про профілактичну обробку перед поїздкою.
fce95717-38a8-4508-ac0d-d5e45ee24857	47f97f4a-ceed-4c98-b074-a4f5d97b0176	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	e17bc031-ee6e-4f2b-a60d-e1c517e39a43	2026-12-28	15:30	16:15	CONFIRMED	Наступне планове заняття курсу фізіореабілітації колінного суглоба.
aff22c9e-b467-4938-a4fa-43043c309877	009a8295-c01c-470e-bc45-0866f1a1bc0c	9200ecef-bd06-40f1-8316-5c922da4636a	809aa6b8-098a-488e-8c3e-06add5f437b2	2026-12-29	09:30	10:30	PENDING	Запис на планову процедуру, очікуємо дзвінка адміністратора щодо підготовки.
6b056031-2c02-43d3-8c0e-1ef6362fbf63	2b4629e6-7f86-4715-b70d-802ab6112cc8	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	119c9017-b8c9-4696-bc18-444b34b1e086	2026-12-29	14:30	15:15	PENDING	Легке примружування лівого ока зранку.
853679bd-c8aa-46b5-a818-f06db01f7159	6d32b6fd-2c0d-450b-ba7d-2e9cc43a7849	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	f9940e87-e2da-47d5-bff2-de17482b25a0	2026-12-30	10:15	11:00	PENDING	Консультація щодо профілактики дископатії у коргі.
8d878bbe-99ac-4378-9535-9559655e5c49	009a8295-c01c-470e-bc45-0866f1a1bc0c	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	0563b208-6605-4935-b7e7-0cce814499c5	2026-12-30	11:30	12:00	PENDING	Передопераційний огляд анестезіолога перед плановим втручанням.
59333144-f1f7-44c6-b391-ed4294e7e89a	87e327b2-e772-4e37-8e76-90728a5fa576	40560969-7271-4ae5-b526-6e8c6ebb2e35	cf0c6683-fc23-4454-95f9-01ca944f1420	2026-12-31	14:45	15:30	PENDING	Підбір корму для виведення шерсті під час сезонної линьки.
8618473f-b9e8-4550-af71-bc0102159d23	4acebd33-4cb2-4238-9232-b28bf31ad2fb	f77f0971-4488-459e-8c0c-b9631e47fab6	19feb005-0db1-496f-9e83-d9c22d608002	2026-12-31	10:00	10:45	PENDING	Консультація щодо контролю ваги та перевірки гормонів щитоподібної залози.
fbbdc63b-a3c7-446d-9a23-ed5d0bc24ac0	8033c022-3056-4250-808a-b609d70598c5	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	81a587c9-dcb8-4849-bed6-2eefa9990ebc	2027-01-01	11:00	11:15	PENDING	Повторний профілактичний огляд старшого собаки.
45d66d82-68c1-4177-b69c-0c12f79d8299	254b1517-890c-4dbe-9e74-3b36987f4883	68912f25-bfed-41f4-824f-79b83d6d9577	74ff113a-df18-4c9e-b22a-21b3a8463d9e	2027-01-01	15:15	16:00	PENDING	Перший профілактичний огляд дегу Іскри у ратолога.
c3eeaa51-6477-4d45-9dd4-7d7798d3917d	1c45f466-8399-40b3-94c9-66bdb3ee16b3	7263af6b-8020-4734-b992-8116c4bfa45a	74ff113a-df18-4c9e-b22a-21b3a8463d9e	2027-01-02	10:30	11:15	PENDING	Аудит температурного режиму та раціону зеленої ігуани.
4de4d5ec-abac-40ad-ba3f-4fcccfe97888	47f97f4a-ceed-4c98-b074-a4f5d97b0176	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	4fb2b66c-b0eb-43c2-90e8-2ad01f85aa68	2027-01-02	16:00	16:30	PENDING	Контрольний рентгенівський знімок після завершення курсу реабілітації.
127110b3-25d5-48a8-828b-7143646a6e3b	a93f6e6f-10b6-4efe-8618-e65b267038f6	c4cb3a71-df86-4a5a-948c-a74b436f186b	7eb5e358-b545-4bdd-a2cb-769b1be061cd	2026-12-17	16:00	16:30	CANCELLED	Скасовано власником через перенесення поїздки на наступний тиждень.
7775d95c-46d1-4adf-9f62-cade1fda9432	7a10dd02-a514-4acb-ad11-20aec747abcc	99b81427-7278-4d8f-a3f4-45b9cf773e8f	a8bf616f-d475-4da0-839c-2d0ffeae867e	2026-12-18	16:00	16:45	CANCELLED	Власниця випадково погодувала собаку вранці перед УЗД — запис перенесено.
863af628-eee5-4c46-bebc-629707f3b2d3	fd6b18c1-50e5-4a6c-8a31-76ecd357d314	ccba9926-a466-46e5-b4cb-e2b094464c36	b70aba70-aae5-453b-ad94-da4726f34c2e	2026-12-24	16:00	16:30	CANCELLED	Клієнт перезаписався на зручніший ранковий час.
fe1b1125-42fd-4427-a846-f62e0caa5cb7	05a44528-931b-4dd5-80d0-37886de65162	68912f25-bfed-41f4-824f-79b83d6d9577	74ff113a-df18-4c9e-b22a-21b3a8463d9e	2026-12-25	16:00	16:45	CANCELLED	Скасовано за запитом власника у телефонному режимі.
f84ed468-47d9-48d7-becb-451a4f215b05	58e9107f-7368-4827-afa8-6186b5a0edc5	8156db97-7ff6-4caa-a558-b62ae7e80034	255b2198-72fc-4f35-b42e-f351a965d956	2026-12-26	16:00	16:30	CANCELLED	Обрано профільного ендокринолога замість загального прийому.
6eaa8788-6d31-4cc8-abb8-4bd723cfe3ae	a3c7e6ed-7775-40f1-9103-37e286f74091	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	7eb5e358-b545-4bdd-a2cb-769b1be061cd	2026-12-29	16:00	16:30	CANCELLED	Перенесено на тиждень після планової дегельмінтизації.
\.


--
-- Data for Name: medical_records; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.medical_records (id, "appointmentId", "petId", "vetId", anamnesis, diagnosis, "treatmentPlan", prescription, attachments) FROM stdin;
d300f0d8-53e8-439a-b403-237865196860	8b3c90e1-0b15-4812-9548-3f9a2ff6c37e	fadb0f29-b4a9-4180-8fef-df722ff6796a	c4cb3a71-df86-4a5a-948c-a74b436f186b	Кіт активний, апетит збережений, переведений на монопротеїновий раціон 2 місяці тому. Свербіж та розчухи в ділянці шиї зникли.	Клінічно здоровий; харчова гіперчутливість у стадії стійкої ремісії.	Продовжити елімінаційну дієту з гідролізатом білка, планова обробка від ектопаразитів раз на 4 тижні.	Лікувальний корм Royal Canin Anallergenic згідно з добовою нормою на вагу 4.9 кг; краплі Селафорт 45 мг одноразово на холку.	{/uploads/records/record-01-cbc-panel.pdf}
97732869-affd-4620-869f-a4fecba14efd	fd605eb0-03ac-4044-88eb-1c09d5662fea	7a10dd02-a514-4acb-ad11-20aec747abcc	9200ecef-bd06-40f1-8316-5c922da4636a	Власниця помітила невелике доброякісне папіломатозне утворення 0.7 см на шкірі біля лівої лопатки, яке травмувалося шлейкою.	Доброякісна шкірна папілома лівої лопаткової ділянки (стан після хірургічного висічення).	Проведено висічення під місцевою інфільтраційною анестезією з накладанням двох внутрішньошкірних швів, що розсмоктуються.	Обробка лінії шва розчином Хлоргексидину 0.05% 2 рази на добу 7 днів; захисна попона або комір до повного загоєння.	{/uploads/records/record-02-biochem-panel.pdf}
b49d3b14-520f-43dd-84d0-8f44708ea53c	d0d84ec2-1f20-4d3e-a165-a00ff30b1cac	9983f355-ba6f-4546-951b-59fd58891ac0	bd075ac4-2185-4939-ab5f-d1b65749e678	Поступове накопичення щільного мінералізованого нальоту на премолярах і молярах верхньої щелепи протягом останнього року, помірний галітоз.	Зубний камінь II ступеня, катаральний маргінальний гінгівіт без ураження пародонтальної звʼязки.	Виконано ультразвуковий скейлінг усіх зубних дуг, полірування пастою дрібної абразивності та аплікацію стоматологічного гелю.	Гель Орозим на ясна щовечора протягом 14 днів; привчання до мʼякої ветеринарної зубної щітки 3 рази на тиждень.	{/uploads/records/record-07-dental-chart.pdf}
ba3caedb-bbc5-44e1-91a1-d0eacd40c53a	d1496684-d62a-4837-9155-a8fd137134b0	009a8295-c01c-470e-bc45-0866f1a1bc0c	8abe4f2f-2676-43bb-8753-e16deb4bebd4	Скарг на задишку чи втомлюваність немає, дихання уві сні 18 рухів за хвилину. Прийшли на планове породне обстеження серця.	Структурних та гемодинамічних ознак гіпертрофічної кардіоміопатії (ГКМП) не виявлено, синусовий ритм.	Медикаментозна кардіотерапія не показана. Рекомендований повторний скринінговий огляд через 12 місяців.	Домашній моніторинг частоти дихальних рухів під час глибокого сну 1 раз на місяць (норма до 27/хв).	{/uploads/records/record-09-echo-report.pdf,/uploads/records/record-05-ecg-lead2.png}
c9ae8b06-4e33-46ca-9f4b-2f680d168228	5d21fa60-c6ac-41d3-a082-fa47f7eef5e8	a93f6e6f-10b6-4efe-8618-e65b267038f6	99b81427-7278-4d8f-a3f4-45b9cf773e8f	Періодично пʼє мало води, сечовипускання безболісне 2 рази на добу. Скерована для контрольної оцінки нирок і сечового міхура.	Ехоструктура паренхіматозних органів збережена; помірна кількість дрібнодисперсної зависі у просвіті сечового міхура без конкрементів.	Стимуляція питного режиму до 45 мл/кг на добу, додавання вологого корму та контрольний аналіз сечі через 4 тижні.	Встановлення питного фонтанчика, перехід на змішане годування (50% паучі з високим вмістом вологи).	{/uploads/records/record-03-abdominal-usg.png}
e4ef5afe-6c10-41a0-b544-365b213686d9	2d6977e0-89df-47be-ac5a-75a4a7ca433c	47f97f4a-ceed-4c98-b074-a4f5d97b0176	b68037ae-a2d7-4d63-8896-2fb033ee2f71	Три дні тому під час активної гри в парку різко підібгав праву задню лапу. Наразі спирається на кінцівку, але береже її після довгої ходи.	Парціальне розтягнення капсульно-звʼязкового апарату правого колінного суглоба без розриву ПХЗ (тест шухляди негативний).	Обмеження стрибків та бігу без повідця на 21 день, короткий курс НПЗП та подальша фізіореабілітація.	Превікокс 57 мг по 1 таблетці 1 раз на добу після їжі протягом 5 днів; прогулянки виключно кроком на короткому повідці.	{/uploads/records/record-10-ortho-xray.jpg}
300b08bc-8a5f-4e9c-a0b6-134e099ac90e	4326ad5c-3a19-4740-a799-2cbf54aca4bf	fd6b18c1-50e5-4a6c-8a31-76ecd357d314	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	Після прогулянки у високій траві зʼявилося примружування правого ока та прозорі виділення. Рогівку лапою не розчісував.	Гострий травматичний фолікулярний конʼюнктивіт правого ока (видалено дрібну насінину трави з нижнього склепіння конʼюнктиви).	Промивання конʼюнктивального мішка під місцевою анестезією, флюоресцеїнова проба негативна (цілісність рогівки збережена).	Очні краплі Тобрекс по 1 краплі у праве око 4 рази на добу 5 днів; зволожувальний гель Корнерегель через 15 хв після крапель.	{/uploads/records/record-11-ophthalmo-test.pdf}
4e912c39-c9f0-4b15-951d-cdf659691e12	a38caf03-4f16-44d7-9396-2d4fcfa6d5b1	8033c022-3056-4250-808a-b609d70598c5	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	Протягом останніх 2 місяців власниця відзначає обережність під час підйому сходами та вставання після сну. Апетит і контроль тазових функцій збережені.	Початковий дегенеративний попереково-крижовий стеноз (синдром кінського хвоста) без вираженого неврологічного дефіциту.	Консервативний контроль нейропатичного болю, нековзкі килимки вдома, ортопедичний матрац та дозована лікувальна фізкультура.	Габапентин 300 мг по 1 капсулі 2 рази на добу 14 днів; контроль ваги у межах 36 кг.	{/uploads/records/record-12-neuro-exam.pdf,/uploads/records/record-20-spine-xray.jpg}
f3a333a5-359c-4e4a-920c-29191bcdec20	e301951c-1407-4f2b-8ce4-390611ec1a64	a3c7e6ed-7775-40f1-9103-37e286f74091	ccba9926-a466-46e5-b4cb-e2b094464c36	У сфінкса швидко накопичується церумінозний секрет у слухових проходах, останні 4 дні трясе головою після сну.	Двобічний церумінозний зовнішній отит, ускладнений помірним переростом дріжджових грибів роду Malassezia.	Проведено відеоотоскопію (барабанні перетинки інтактні), мʼяку санацію слухових проходів лосьйоном та місцеву протигрибкову терапію.	Лосьйон Отіфрі для очищення вух 2 рази на тиждень; краплі Суролан по 4 краплі у кожне вухо 2 рази на добу 10 днів.	{/uploads/records/record-23-ear-swab.webp,/uploads/records/record-06-skin-cytology.webp}
82911b38-986c-4aca-9dd9-18816d62e9a4	d50bad22-abe7-4e86-9333-7d253ddb2bfb	dbab16c4-9c5b-45eb-8efe-0abd90ec21dc	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	Тхір клінічно активний, слизові рожеві, СНК 1.5 с, аускультативно тони серця ясні, дихання везикулярне.	Клінічно стабільний пацієнт, анестезіологічний ризик за шкалою ASA I — допущений до седації.	Голодна пауза не більше 3 годин перед процедурою (профілактика гіпоглікемії у тхорів), інгаляційна анестезія севофлураном.	Підігрів на водяному матраці під час втручання та контроль глюкози крові кожні 30 хвилин.	{/uploads/records/record-24-preop-panel.pdf}
8a71633d-d524-44f1-9f42-2bbca881accc	f19addf5-8b6c-407c-8413-ff06e5cab45a	05a994f9-f5a8-4768-90da-ab17bf7063b1	40560969-7271-4ae5-b526-6e8c6ebb2e35	Після різкого переходу на новий сухий корм зʼявився метеоризм та нестійкий стілець без домішок крові. Блювання не було, температура 38.5 °C.	Гостра аліментарна ентеропатія легкого ступеня на тлі різкої зміни раціону.	Плавний перехід на легкозасвоюваний гастроінтестинальний раціон із помірним вмістом жиру (12%) та курс ентеросорбентів і пробіотиків.	Корм Purina Pro Plan Veterinary Diets EN дробно 3 рази на добу 21 день; пробіотик FortiFlora по 1 саше на добу 14 днів.	{/uploads/records/record-13-gastro-usg.png}
8e8e1bc3-2367-4c91-af02-6db38477702e	52cd6031-01e5-4afb-b5a0-f97434235cc5	87e327b2-e772-4e37-8e76-90728a5fa576	57a74971-80e4-42d0-a66d-70872b013155	Кіт бадьорий, користується питним фонтаном, діурез регулярний. Скерований на щорічний контроль функції нирок.	Функція нирок збережена (SDMA 11 мкг/дл, креатинін у межах норми, протеїнурія відсутня).	Специфічна нефропротекторна терапія не потрібна. Продовжити підтримку водного балансу та контроль артеріального тиску раз на рік.	Плановий контроль загального аналізу сечі з мікроскопією осаду через 6–12 місяців.	{/uploads/records/record-14-renal-panel.pdf,/uploads/records/record-08-urinalysis.pdf}
e3cebf9a-8fc1-4e7f-8ee8-df9077017d25	b6c371ae-567b-4e24-8569-f39b3479c40a	58e9107f-7368-4827-afa8-6186b5a0edc5	f77f0971-4488-459e-8c0c-b9631e47fab6	Кішці 8 років, вага стабільна 3.6 кг, поліфагії чи тахікардії немає. Проведено профілактичну ендокринологічну панель.	Еутиреоїдний стан (загальний Т4 31.5 нмоль/л), порушень вуглеводного обміну не виявлено.	Зберегти поточний збалансований раціон для стерилізованих котів старшого віку, щорічний геріатричний контроль.	Контрольне вимірювання маси тіла щомісяця вдома та повторний скринінг tT4 через 12 місяців.	{/uploads/records/record-15-thyroid-t4.pdf}
d80001b6-1305-4137-bb87-e0e3dbf2c01f	d4547406-2815-4611-97cd-a242b197f678	4acebd33-4cb2-4238-9232-b28bf31ad2fb	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	Підшкірне округле безболісне утворення діаметром 1.8 см у ділянці правого боку, рухоме, шкіра над ним не змінена.	Доброякісна підшкірна ліпома правого латерального відділу грудної стінки (підтверджено цитологією ТІАБ).	Хірургічне втручання наразі не показане. Динамічне спостереження з вимірюванням розміру лінійкою раз на 3 місяці.	Плановий контрольний огляд онколога через 6 місяців або раніше у разі швидкого росту утворення.	{/uploads/records/record-16-onco-histology.pdf}
f1a94f42-a6cf-49cc-b509-6239c8dc9cd4	dbebeedc-781d-474e-95a2-7aa71427ec0a	393f48f8-a758-45a1-a596-98b698e43a35	68912f25-bfed-41f4-824f-79b83d6d9577	Шиншила активна, поїдає сіно охоче, слинотечі немає, болюси рівні. Плановий огляд ротової порожнини оглядовим розширювачем.	Фізіологічне стирання різців і щічних зубів, клінічно здорова.	Підтримувати частку грубоволокнистого сіна у раціоні не менше 80%, забезпечити гілочки яблуні для сточування різців.	Пісочні ванни з вулканічним цеолітом по 20 хвилин двічі на тиждень; контроль ваги на кухонних вагах щотижня.	{/uploads/records/record-17-rodent-xray.jpg}
e195d60f-2114-42bc-80b1-3e59aa8e097b	08f34b60-e297-44bd-8492-971b4cf36ac9	9e494b76-3056-49b0-bdaa-e440b45269ae	7263af6b-8020-4734-b992-8116c4bfa45a	Черепаха активно плаває, виходить на берег під лампу розжарювання та нову UVB 10.0. Карапакс і пластрон тверді, линька щитків рівномірна.	Клінічно здорова прісноводна черепаха; мінеральний обмін компенсований.	Годування нежирною річковою рибою з дрібними кістками та водними рослинами (ряска, роголисник) 3 рази на тиждень.	Сепія (панцир каракатиці) у вільному доступі у воді; планова заміна UVB-лампи кожні 9–10 місяців.	{/uploads/records/record-18-reptile-panel.pdf}
16f30ea2-c64c-4baf-99fc-44c7d079b27c	19eab619-c632-4f40-9efa-ba1d0300dc3a	bee74f1d-a645-4be4-b496-9b59a8e9a654	8156db97-7ff6-4caa-a558-b62ae7e80034	Плановий контрольний огляд через 3 місяці після лапароскопічної оваріогістеректомії. Загальний стан відмінний.	Стан після оваріогістеректомії без ускладнень; вільна рідина та культьові гранульоми у черевній порожнині відсутні.	Обмежень щодо фізичної активності немає. Підтримувати стабільну вагу тіла на кормі для стерилізованих котів.	Профілактична дегельмінтизація Мільбемаксом 1 раз на квартал згідно з вагою 3.7 кг.	{/uploads/records/record-19-repro-usg.png}
0aab8497-8068-43e8-82d4-da1a94da5748	146855be-588b-4a2a-bff2-1eb256f4b5fa	001a6cba-77f1-4888-8204-f4100c7d9b68	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	Власник звернувся через періодичне чхання вранці протягом тижня. Апетит та активність збережені, порфіринових виділень мало.	Легеневі поля прозорі, вогнищевих інфільтратів не виявлено; помірний катаральний риніт верхніх дихальних шляхів.	Підвищення вологості повітря у кімнаті до 50–55%, заміна тирси на кукурудзяний або паперовий безпиловий наповнювач.	Інгаляції фізіологічним розчином NaCl 0.9% через небулайзер у боксі по 10 хвилин 2 рази на добу 7 днів.	{/uploads/records/record-04-thorax-xray.jpg}
838fd83b-e1a2-43b6-a67d-9e3988a2c808	63c9c3a8-d30e-40eb-a859-801443a31433	6d32b6fd-2c0d-450b-ba7d-2e9cc43a7849	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	Дегельмінтизація проведена за 10 днів до візиту препаратом Дронтал Плюс. Скарг немає, температура 38.4 °C, лімфовузли не збільшені.	Клінічно здоровий, вакцинований комплексною вакциною Nobivac DHPPi + RL.	Спостереження у клініці протягом 20 хвилин після інʼєкції — побічних реакцій не зафіксовано. Уникати переохолодження 3 дні.	Наступна планова щорічна ревакцинація через 12 місяців; щомісячна профілактика кліщів у теплий сезон.	{/uploads/records/record-21-vaccine-cert.pdf}
185d1b8f-02a4-4d44-9b71-db029186a9b7	66a8c339-d9a1-4b32-95fd-e0c17c4cd244	47f97f4a-ceed-4c98-b074-a4f5d97b0176	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	Скерований ортопедом після гострої фази розтягнення звʼязок правого колінного суглоба. Кульгавість мінімальна, помірна гіпотрофія квадрицепса.	Відновлювальний період після розтягнення звʼязок правого колінного суглоба, функціональна асиметрія опори 10%.	Проведено міофасціальний реліз, пасивну мобілізацію суглоба та вправи на балансувальній подушці. Призначено курс із 6 занять.	Домашні вправи «сісти-встати» на нековзкому килимку 2 підходи по 8 повторів щодня; контроль через 7 днів.	{/uploads/records/record-22-rehab-plan.pdf}
060685f2-de01-41df-9beb-9d9911abea0a	e78bd8ac-1abf-4b68-9288-8d3896a5c6f6	05a994f9-f5a8-4768-90da-ab17bf7063b1	c4cb3a71-df86-4a5a-948c-a74b436f186b	Плановий огляд, апетит помірний, шкірні покриви чисті, температура тіла 38.6 °C, рухливість активна.	Клінічно здоровий пацієнт, кондиція тіла оптимальна (BCS 5/9).	Зберегти поточний режим годування з обмеженням простих вуглеводів та щоденним моціоном не менше 40 хвилин.	Планова обробка від гельмінтів двічі на рік та контрольний огляд через 6 місяців.	{}
92fcf56c-37f4-48e2-9c7c-ef049853e0ae	2757b0cc-2891-4f6d-874b-7d8fb41186fb	87e327b2-e772-4e37-8e76-90728a5fa576	9200ecef-bd06-40f1-8316-5c922da4636a	Тиждень тому подряпав подушечку передньої лапи об ігровий комплекс. Проводилися місцеві антисептичні обробки вдома.	Поверхнева садна мʼякуша правої грудної кінцівки у стадії повної епітелізації без ознак запалення.	Хірургічна обробка чи системна антибіотикотерапія не потрібні, захисний комір можна зняти.	Зволожувальний захисний віск для подушечок лап 1 раз на добу протягом 5 днів.	{}
6c1abe90-2950-4ce1-802a-76a38617a6a3	3e6ca174-01b2-40e2-bf59-0f04256b8ec3	fd6b18c1-50e5-4a6c-8a31-76ecd357d314	bd075ac4-2185-4939-ab5f-d1b65749e678	Власниця звернулася для оцінки стану емалі після використання жувальних іграшок. Скарг на біль під час жування немає.	Ножицеподібний фізіологічний прикус, емаль ікла та премолярів ціла, початковий мʼякий наліт.	Відмовитися від надто твердих оленячих рогів та кісток на користь безпечних латексних іграшок, щоб уникнути сколів зубів.	Щоденне або тричі на тиждень чищення зубів ферментною ветеринарною пастою зі смаком птиці.	{}
efa0c83e-af84-4033-bcf8-07e5c7760541	9b8b6e87-dd7a-4fa1-b174-fea86b947364	8033c022-3056-4250-808a-b609d70598c5	8abe4f2f-2676-43bb-8753-e16deb4bebd4	Плановий огляд серцево-судинної системи у вівчарки 8 років. Переносимість помірних прогулянок добра, кашлю немає.	Нормотензія (САТ 132 мм рт. ст.), патологічних серцевих шумів не вислуховується.	Продовжити звичний помірний режим прогулянок, уникати фізичних навантажень у спеку.	Плановий кардіологічний контроль раз на 12 місяців.	{}
84c174b6-57be-49dc-bf98-67830734a0ff	1263f992-f1f6-495e-8c52-3841dd3ed416	915353b8-8619-483e-9a83-fdd7c9a405c8	68912f25-bfed-41f4-824f-79b83d6d9577	Кролик активний, споживає багато тимофіївки, горошки великі та сформовані. Звернулися для огляду різців і корекції кігтів.	Клінічно здоровий карликовий кролик, оклюзія різців і премолярів правильна.	Проведено гігієнічне підрізання кігтів та огляд підошов скакальних суглобів (пододерматиту немає).	Зберігати мʼякий килимок у зоні відпочинку та свіжу воду в керамічній мисці щодня.	{}
81fbe8b3-25bd-4a4b-8517-d44a0af9cb91	eefc1356-d3a8-4daa-b0f1-10b0004a2ab7	c46fbc0c-c546-40c7-8503-b7f8ae901b55	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	Тварина клінічно здорова, власник готує документи для подорожей у межах країни та Європи.	Клінічно здоровий; імплантовано мікрочіп стандарту ISO 11784/11785 у підшкірну ділянку холки.	Перевірено зчитування транспондера сканером до та після введення, вклеєно штрих-код у ветеринарний паспорт.	Не купати тварину та не вичісувати ділянку між лопатками протягом 3 діб.	{}
\.


--
-- Data for Name: pet_species; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.pet_species (id, code, name) FROM stdin;
5a50dff9-5da3-40e5-9a12-ed71fbe18835	cat	Кіт
50d7db25-8f42-4613-b1c3-ff600ca3976e	dog	Собака
2f000b61-e91a-4fbd-9713-52d4e771b7f9	rabbit	Кролик
125db362-8807-4d0a-a140-6b2ac80229ed	bird	Птах
aafaa214-5d0c-42d0-89ab-e2c45c640887	hamster	Хомʼяк
582e4e20-5304-4725-a345-cb5d55eeeeb3	guinea-pig	Морська свинка
23729be2-30e5-4f5f-98d7-a0cb99842c64	ferret	Тхір
71c7c56e-14b1-42ee-817b-c1d2c85bf69e	turtle	Черепаха
9c37f123-3959-458c-a97a-3604a693f107	reptile	Рептилія
03bae081-fe36-41a6-8875-9d313eac7377	fish	Риба
3a2db321-26a5-4c6a-b256-49534d894afc	other	Інше
4773909d-5a8c-453b-b82a-23722a2de392	parrot	Папуга
79850037-a0ab-40eb-928e-6e83318724a7	chinchilla	Шиншила
baab8d79-cf75-4a79-9437-76cff25f6668	rat	Декоративний щур
5ad99bf7-6b10-44a2-b56d-98db05fc8730	degu	Дегу
142e1040-f7e0-4d9b-8151-2c4deb397583	hedgehog	Африканський їжак
ca66ec07-383f-437b-870c-2762758147cd	gecko	Еублефар
d00311a5-1188-4bde-b44d-00936b25a653	iguana	Ігуана
78f135fb-5543-4f1c-8119-5bcc70f60f6b	canary	Канарка
26bae2ad-f980-41e4-b934-488690e76096	axolotl	Аксолотль
\.


--
-- Data for Name: pets; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.pets (id, "ownerId", name, breed, gender, "birthDate", weight, "microchipNumber", "additionalData", "photoUrl", species_id) FROM stdin;
dbab16c4-9c5b-45eb-8efe-0abd90ec21dc	deed3b7b-120e-4b66-ab8b-6e09e21d976d	Коко	Корела німфа	FEMALE	2022-11-03 00:00:00	0.095	804098100000119	Контактна пташка, полюбляє гілочки верби та свіжі пророщені зерна.	/uploads/pets/pet-19-koko.png	125db362-8807-4d0a-a140-6b2ac80229ed
fadb0f29-b4a9-4180-8fef-df722ff6796a	36f9893d-f632-428e-bb4c-9206b57a4093	Міло	Британська короткошерста	MALE	2022-05-14 00:00:00	4.9	804098100000101	Спокійно переносить забір крові, схильний до харчової алергії на курку.	/uploads/pets/pet-01-milo.webp	5a50dff9-5da3-40e5-9a12-ed71fbe18835
7a10dd02-a514-4acb-ad11-20aec747abcc	36f9893d-f632-428e-bb4c-9206b57a4093	Рекс	Золотистий ретривер	MALE	2021-08-03 00:00:00	31.8	804098100000102	Доброзичливий, любить ласощі після огляду, регулярно обробляється Сімпарікою.	/uploads/pets/pet-02-reks.jpg	50d7db25-8f42-4613-b1c3-ff600ca3976e
a93f6e6f-10b6-4efe-8618-e65b267038f6	4630aa5d-6f63-466a-bc32-4e7157fd8186	Луна	Шотландська висловуха	FEMALE	2023-02-19 00:00:00	3.7	804098100000103	Стерилізована, рекомендований щорічний контроль суглобів та аналізу сечі.	/uploads/pets/pet-03-luna.webp	5a50dff9-5da3-40e5-9a12-ed71fbe18835
9983f355-ba6f-4546-951b-59fd58891ac0	96956d27-8fcb-4714-a352-9b3cc74f09a7	Барні	Французький бульдог	MALE	2020-11-10 00:00:00	12.6	804098100000104	Брахіцефал, чутливі вуха та схильність до утворення зубного каменю.	/uploads/pets/pet-04-barni.png	50d7db25-8f42-4613-b1c3-ff600ca3976e
915353b8-8619-483e-9a83-fdd7c9a405c8	d6f5342e-dff4-49a2-b357-12bb26f8adaa	Сніжок	Нідерландський карликовий	MALE	2024-03-22 00:00:00	1.35	804098100000105	Основа раціону — лугове сіно тимофіївки, контроль оклюзії щічних зубів кожні 6 місяців.	/uploads/pets/pet-05-snizhok.webp	2f000b61-e91a-4fbd-9713-52d4e771b7f9
b70ed722-214b-4c9e-89ae-b91b85d30ab6	902fbed2-8136-4cda-beef-e1d08d12f058	Кеша	Хвилястий папуга	MALE	2023-09-05 00:00:00	0.042	804098100000106	Активний, утримується у просторій вольєрній клітці з УФ-лампою для птахів.	/uploads/pets/pet-06-kesha.jpg	4773909d-5a8c-453b-b82a-23722a2de392
009a8295-c01c-470e-bc45-0866f1a1bc0c	325ce34e-d02d-448c-bc21-702ed926a00c	Персик	Мейн-кун	MALE	2021-04-12 00:00:00	7.8	804098100000107	Проходить плановий щорічний кардіоскринінг (ЕхоКГ) згідно з породними рекомендаціями.	/uploads/pets/pet-07-persyk.webp	5a50dff9-5da3-40e5-9a12-ed71fbe18835
fd6b18c1-50e5-4a6c-8a31-76ecd357d314	9089abd2-f89d-447d-8d8f-3864417133a4	Джек	Джек-рассел-терʼєр	MALE	2022-07-28 00:00:00	7.4	804098100000108	Надзвичайно рухливий на прогулянках, бажано оглядати у першій половині дня.	/uploads/pets/pet-08-dzhek.jpg	50d7db25-8f42-4613-b1c3-ff600ca3976e
05a994f9-f5a8-4768-90da-ab17bf7063b1	4d3b557e-3755-4ff1-8727-509fedf5f7d7	Буся	Американська гладкошерста	FEMALE	2024-01-15 00:00:00	0.92	804098100000109	Отримує додатковий вітамін C із свіжою зеленню та болгарським перцем.	/uploads/pets/pet-09-busia.webp	582e4e20-5304-4725-a345-cb5d55eeeeb3
05a44528-931b-4dd5-80d0-37886de65162	07b3746c-f3ff-4c65-a646-673a8dcf6f53	Хома	Сирійський золотистий	MALE	2025-05-02 00:00:00	0.14	804098100000110	Нічний режим активності, під час огляду тримати у мʼякому рушничку.	/uploads/pets/pet-10-homa.png	aafaa214-5d0c-42d0-89ab-e2c45c640887
22ce3985-abd5-4294-9113-1febd76cfed8	e4b86348-cafd-4f60-8a0f-b427fa897086	Бандит	Соболиний домашній тхір	MALE	2022-10-18 00:00:00	1.45	804098100000111	Вакцинований проти чуми мʼясоїдних та сказу, допитливий характер.	/uploads/pets/pet-11-bandyt.webp	23729be2-30e5-4f5f-98d7-a0cb99842c64
9e494b76-3056-49b0-bdaa-e440b45269ae	a827d328-c8d0-49bc-b552-c63ab23257f7	Шелдон	Червоновуха прісноводна	MALE	2019-06-10 00:00:00	0.68	804098100000112	Акватераріум 180 л із зовнішнім фільтром, острівцем прогріву та лампою UVB 10.0.	/uploads/pets/pet-12-sheldon.jpg	71c7c56e-14b1-42ee-817b-c1d2c85bf69e
87e327b2-e772-4e37-8e76-90728a5fa576	8f9f219f-4874-4750-814e-df0538b8220e	Сімба	Бенгальська	MALE	2020-09-30 00:00:00	5.4	804098100000113	Контроль водного режиму (пʼє з питного фонтанчика), чутливий до стресу в переносці.	/uploads/pets/pet-13-simba.webp	5a50dff9-5da3-40e5-9a12-ed71fbe18835
8033c022-3056-4250-808a-b609d70598c5	f8e070e2-2fa6-4efd-b370-8852258e5cdc	Роні	Німецька вівчарка	MALE	2018-12-14 00:00:00	36.5	804098100000114	Вихований службовий пес, приходить у наморднику згідно з правилами клініки.	/uploads/pets/pet-14-roni.jpg	50d7db25-8f42-4613-b1c3-ff600ca3976e
2b4629e6-7f86-4715-b70d-802ab6112cc8	a3368bbe-9de5-4c58-b659-794fb82b78e7	Чіка	Гарцький роллер	FEMALE	2024-04-08 00:00:00	0.024	804098100000115	Сезонна линька проходить без ускладнень, отримує мінеральну підгодівлю.	/uploads/pets/pet-15-chika.png	78f135fb-5543-4f1c-8119-5bcc70f60f6b
393f48f8-a758-45a1-a596-98b698e43a35	6a42be05-5d97-4d42-a6f2-9cf7073a7918	Шуша	Стандартна сіра шиншила	FEMALE	2022-01-25 00:00:00	0.58	804098100000116	Чутлива до перегріву (транспортування лише з охолоджувальним елементом влітку).	/uploads/pets/pet-16-shusha.webp	79850037-a0ab-40eb-928e-6e83318724a7
001a6cba-77f1-4888-8204-f4100c7d9b68	eb7eb996-701e-49e0-bb74-af50b1a2ef0e	Піксель	Плямистий еублефар	MALE	2023-07-11 00:00:00	0.065	804098100000117	Раціон — цвіркуни й таргани з кальцієво-вітамінним напиленням, линяє регулярно.	/uploads/pets/pet-17-piksel.jpg	ca66ec07-383f-437b-870c-2762758147cd
8d2c1584-44fd-43fa-a7e6-462c5767876d	b5e147be-60b9-412d-8f13-2bacd6d602e6	Ремі	Дамбо стандарт	MALE	2025-02-14 00:00:00	0.41	804098100000118	Ручний, схильний до респіраторних ринітів при низькій вологості повітря.	/uploads/pets/pet-18-remy.webp	baab8d79-cf75-4a79-9437-76cff25f6668
a3c7e6ed-7775-40f1-9103-37e286f74091	1f79d8a5-3687-4439-b32f-c1bcee72e479	Олівер	Канадський сфінкс	MALE	2023-05-20 00:00:00	4.2	804098100000120	Потребує теплого пледа на оглядовому столі та регулярної гігієни вушних раковин.	/uploads/pets/pet-20-oliver.webp	5a50dff9-5da3-40e5-9a12-ed71fbe18835
4acebd33-4cb2-4238-9232-b28bf31ad2fb	af5d8163-37b7-44cb-ab31-e9af2860cec0	Берта	Лабрадор-ретривер	FEMALE	2019-03-17 00:00:00	29.4	804098100000121	Контроль маси тіла, стерилізована, алергічних реакцій на препарати не зафіксовано.	/uploads/pets/pet-21-berta.jpg	50d7db25-8f42-4613-b1c3-ff600ca3976e
bee74f1d-a645-4be4-b496-9b59a8e9a654	9d3eb32f-9e39-4ae2-9982-8b3b75f664ff	Колючка	Африканський карликовий їжак	FEMALE	2024-06-09 00:00:00	0.38	804098100000122	Згортається у клубок при різких звуках, у тераріумі підтримується температура +24 °C.	/uploads/pets/pet-22-koliuchka.webp	142e1040-f7e0-4d9b-8151-2c4deb397583
1c45f466-8399-40b3-94c9-66bdb3ee16b3	82de1561-ef2a-4b7c-aeaf-13afb32f5c64	Смарагд	Зелена ігуана	MALE	2021-10-01 00:00:00	2.15	804098100000123	Рослиноїдний раціон із високим співвідношенням кальцію до фосфору.	/uploads/pets/pet-23-smarahd.png	d00311a5-1188-4bde-b44d-00936b25a653
a5691782-3986-47aa-9daf-81d6a38fcfca	8d179dfe-269e-448f-8fda-1e2d291b5ea6	Немо	Сіамський півник королівський	MALE	2025-07-12 00:00:00	0.012	804098100000124	Акваріум 30 л із терморегулятором 26 °C та живими рослинами, фото- та водні тести.	/uploads/pets/pet-24-nemo.webp	03bae081-fe36-41a6-8875-9d313eac7377
c46fbc0c-c546-40c7-8503-b7f8ae901b55	d8fa94b7-d388-43b3-8b1d-fa35400bee17	Пушок	Французький висловухий баран	MALE	2023-08-27 00:00:00	2.25	804098100000125	Вакцинований проти міксоматозу та ВГХК, потребує періодичного огляду слухових проходів.	/uploads/pets/pet-25-pushok.jpg	2f000b61-e91a-4fbd-9713-52d4e771b7f9
254b1517-890c-4dbe-9e74-3b36987f4883	4630aa5d-6f63-466a-bc32-4e7157fd8186	Іскра	Чилійська білка дегу	FEMALE	2024-02-11 00:00:00	0.23	804098100000126	Сувора безцукрова дієта (профілактика діабетичної катаракти), ніколи не брати за хвіст.	/uploads/pets/pet-26-iskra.webp	5ad99bf7-6b10-44a2-b56d-98db05fc8730
c40b1dfc-8361-41c1-a58f-3269b84ab7e3	96956d27-8fcb-4714-a352-9b3cc74f09a7	Лучик	Лейцистовий рожевий аксолотль	OTHER	2024-09-19 00:00:00	0.11	804098100000127	Холодноводний акваріум з чистим піском та охолодженням води до +17..18 °C.	/uploads/pets/pet-27-luchik.png	26bae2ad-f980-41e4-b934-488690e76096
58e9107f-7368-4827-afa8-6186b5a0edc5	d6f5342e-dff4-49a2-b357-12bb26f8adaa	Фрея	Сіамська традиційна	FEMALE	2018-04-06 00:00:00	3.6	804098100000128	Старша пацієнтка, проходить регулярний контроль функції щитоподібної залози та нирок.	/uploads/pets/pet-28-freia.webp	5a50dff9-5da3-40e5-9a12-ed71fbe18835
47f97f4a-ceed-4c98-b074-a4f5d97b0176	902fbed2-8136-4cda-beef-e1d08d12f058	Оскар	Бігль	MALE	2021-01-30 00:00:00	14.2	804098100000129	Після розтягнення звʼязок колінного суглоба відвідує курс фізіореабілітації.	/uploads/pets/pet-29-oskar.jpg	50d7db25-8f42-4613-b1c3-ff600ca3976e
c60e527a-06fe-4993-bb01-f983aada51f3	325ce34e-d02d-448c-bc21-702ed926a00c	Златка	Бородата агама	FEMALE	2022-08-16 00:00:00	0.39	804098100000130	Спокійна, привчена до рук та теплих ванночок під час линьки.	/uploads/pets/pet-30-zlatka.webp	9c37f123-3959-458c-a97a-3604a693f107
6d32b6fd-2c0d-450b-ba7d-2e9cc43a7849	9089abd2-f89d-447d-8d8f-3864417133a4	Арчі	Вельш-коргі пемброк	MALE	2023-03-09 00:00:00	12.1	804098100000131	Контроль ваги для зменшення навантаження на поперековий відділ хребта.	/uploads/pets/pet-31-archi.jpg	50d7db25-8f42-4613-b1c3-ff600ca3976e
ce8221d1-a696-4fa8-a507-76b79d0b15ae	4d3b557e-3755-4ff1-8727-509fedf5f7d7	Кекс	Декоративний мініпіг	MALE	2023-12-01 00:00:00	18.5	804098100000132	Полюбляє шматочки яблука під час розчистки ратиць та профілактичного огляду.	/uploads/pets/pet-32-keks.webp	3a2db321-26a5-4c6a-b256-49534d894afc
\.


--
-- Data for Name: reviews; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.reviews (id, "userId", "vetId", rating, title, comment, "createdAt", service_ids, updated_at) FROM stdin;
c192b391-8595-42e9-a88d-cdd6865a3fb8	36f9893d-f632-428e-bb4c-9206b57a4093	c4cb3a71-df86-4a5a-948c-a74b436f186b	5	Дуже уважний огляд без жодного стресу для кота	Пані Олена спокійно взяла кров у нашого Міло з першої спроби, детально пояснила кожен показник у бланку аналізів та скоригувала раціон.	2026-12-22 15:12:40.711	{15e81908-bbba-4c34-b26d-4b8b6d85e2c0}	2026-12-22 15:13:18.443
36234f3b-490f-402b-a922-58a9b960b55f	36f9893d-f632-428e-bb4c-9206b57a4093	9200ecef-bd06-40f1-8316-5c922da4636a	5	Акуратний косметичний шов і чіткі рекомендації	Андрій виконав процедуру дуже швидко й делікатно. Шов загоївся за тиждень майже без сліду, Рекс навіть не намагався його розлизувати.	2026-12-22 15:12:40.715	{459c24e7-a5c3-4f99-8c65-90b20ff83e73}	2026-12-22 15:13:18.448
b08571dd-d152-4452-b2af-1d64feba0e15	96956d27-8fcb-4714-a352-9b3cc74f09a7	bd075ac4-2185-4939-ab5f-d1b65749e678	5	Зубки Барні знову білосніжні!	Ірина чудово провела ультразвукову чистку, видала заповнену стоматологічну карту та навчила нас правильно доглядати за яснами вдома.	2026-12-22 15:12:40.719	{b6d5ed86-88fd-437d-9d63-9accad286f6a}	2026-12-22 15:13:18.451
8e00ec30-e94e-4263-9060-fe25fa58b853	325ce34e-d02d-448c-bc21-702ed926a00c	8abe4f2f-2676-43bb-8753-e16deb4bebd4	5	Професійний кардіоскринінг для мейн-куна	Дмитро обстежив Персика у спокійній атмосфері без фіксації силою, віддав розгорнутий протокол ЕхоКГ та стрічку ЕКГ.	2026-12-22 15:12:40.723	{1cd5d133-62a9-495b-b262-72393278fc31}	2026-12-22 15:13:18.454
74e08444-e6b0-4383-994d-91232883ca69	4630aa5d-6f63-466a-bc32-4e7157fd8186	99b81427-7278-4d8f-a3f4-45b9cf773e8f	5	Дуже детальне УЗД та зрозумілі знімки	Наталія уважно оглянула всі органи, показала на екрані сечовий міхур Луни й порадила прості способи збільшити споживання води.	2026-12-22 15:12:40.727	{a8bf616f-d475-4da0-839c-2d0ffeae867e}	2026-12-22 15:13:18.458
1dd8c3bc-f906-4bb5-9f07-0165431bc7d7	902fbed2-8136-4cda-beef-e1d08d12f058	b68037ae-a2d7-4d63-8896-2fb033ee2f71	5	Чітка діагностика без зайвих призначень	Максим ретельно перевірив суглоб Оскара, зробив рентген і заспокоїв, що операція не потрібна — достатньо спокою та реабілітації.	2026-12-22 15:12:40.731	{2f47d406-9157-4d71-9449-99530b9d5a9b}	2026-12-22 15:13:18.462
894b4d88-335b-4fc4-8389-2c8e662979ed	9089abd2-f89d-447d-8d8f-3864417133a4	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	5	Врятували око Джека за один візит	Софія під мікроскопом одразу знайшла крихітну травинку за повікою й перевірила рогівку барвником. Вже ввечері пес відкрив око повністю!	2026-12-22 15:12:40.734	{119c9017-b8c9-4696-bc18-444b34b1e086}	2026-12-22 15:13:18.465
7985b0cc-e5ff-40cf-bd65-a620e2e8ef67	f8e070e2-2fa6-4efd-b370-8852258e5cdc	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	4	Ґрунтовний неврологічний огляд вівчарки	Тарас перевірив усі рефлекси Роні, детально розповів про вікові зміни хребта й підібрав мʼяку схему підтримки. Трохи зачекали у черзі 5 хвилин, але прийом чудовий.	2026-12-22 15:12:40.738	{f9940e87-e2da-47d5-bff2-de17482b25a0}	2026-12-22 15:13:18.468
3833ec00-0cb3-4fc3-9b89-9af762d2d3c3	1f79d8a5-3687-4439-b32f-c1bcee72e479	ccba9926-a466-46e5-b4cb-e2b094464c36	5	Нарешті розібралися з вушками нашого сфінкса	Катерина зробила мазок просто під час прийому, показала клітини під мікроскопом і навчила делікатно промивати вуха лосьйоном без ватних паличок.	2026-12-22 15:12:40.742	{b70aba70-aae5-453b-ad94-da4726f34c2e}	2026-12-22 15:13:18.471
c306a29e-e9a8-4d89-80dc-583795a9772e	deed3b7b-120e-4b66-ab8b-6e09e21d976d	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	5	Максимальна увага до безпеки наркозу	Олександр пояснив усі особливості анестезії саме для тхорів, наголосив на короткій голодній дієті й розвіяв усі наші хвилювання.	2026-12-22 15:12:40.746	{0563b208-6605-4935-b7e7-0cce814499c5}	2026-12-22 15:13:18.474
888d5a73-9c71-4b88-94fc-0a2b3157dc88	4d3b557e-3755-4ff1-8727-509fedf5f7d7	40560969-7271-4ae5-b526-6e8c6ebb2e35	5	Швидко налагодили травлення Берти	Тетяна розрахувала точну калорійність порцій для нашого лабрадора та розписала графік плавного переходу на новий раціон.	2026-12-22 15:12:40.75	{cf0c6683-fc23-4454-95f9-01ca944f1420}	2026-12-22 15:13:18.477
f24edf08-5f14-4d31-b46a-982854455674	8f9f219f-4874-4750-814e-df0538b8220e	57a74971-80e4-42d0-a66d-70872b013155	5	Спокій за здоровʼя нирок кота	Богдан детально розібрав результати SDMA та аналізу сечі Сімби, нічого зайвого не призначив і дав корисні поради щодо питного режиму.	2026-12-22 15:12:40.754	{2db7ec2e-b723-4d42-acdf-80c2ab1f2fe8}	2026-12-22 15:13:18.481
536cffd5-1e40-409b-9e23-1ffc71918124	d6f5342e-dff4-49a2-b357-12bb26f8adaa	f77f0971-4488-459e-8c0c-b9631e47fab6	5	Дбайливе ставлення до вікової кішки	Юлія дуже ніжно провела пальпацію щитоподібної залози Фреї та докладно пояснила результати гормональної панелі.	2026-12-22 15:12:40.758	{19feb005-0db1-496f-9e83-d9c22d608002}	2026-12-22 15:13:18.484
4d48c2f2-1f15-42a1-8806-ad678f435b01	af5d8163-37b7-44cb-ab31-e9af2860cec0	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	5	Швидка цитологія та заспокійливий діагноз	Роман одразу зробив тонкоголкову пункцію кульки під шкірою Берти й підтвердив звичайну доброякісну ліпому. Щиро дякуємо за чесність і професіоналізм!	2026-12-22 15:12:40.762	{255b2198-72fc-4f35-b42e-f351a965d956}	2026-12-22 15:13:18.487
b5590b7c-5645-4746-82cb-3888b4b85e40	6a42be05-5d97-4d42-a6f2-9cf7073a7918	68912f25-bfed-41f4-824f-79b83d6d9577	5	Справжній фахівець із шиншил та гризунів	Анастасія дуже впевнено й лагідно оглянула зубки Шуші за допомогою спеціального отоскопа без наркозу, дала цінні поради щодо сіна.	2026-12-22 15:12:40.766	{74ff113a-df18-4c9e-b22a-21b3a8463d9e}	2026-12-22 15:13:18.49
de9bcee5-e789-4b54-b18b-baa72d1e3d28	a827d328-c8d0-49bc-b552-c63ab23257f7	7263af6b-8020-4734-b992-8116c4bfa45a	5	Рідкісний у місті грамотний герпетолог	Віктор перевірив панцир Шелдона, оцінив біохімію крові на кальцій і допоміг правильно виставити відстань від УФ-лампи до острівця.	2026-12-22 15:12:40.77	{74ff113a-df18-4c9e-b22a-21b3a8463d9e}	2026-12-22 15:13:18.493
f99874b4-2b56-4a6e-86b4-48b669752efb	9d3eb32f-9e39-4ae2-9982-8b3b75f664ff	8156db97-7ff6-4caa-a558-b62ae7e80034	5	Уважний післяопераційний супровід	Оксана провела контрольне УЗД нашій Луні, підтвердила ідеальне загоєння всередині й відповіла на всі запитання про подальший догляд.	2026-12-22 15:12:40.774	{f7654149-e7af-471c-a63f-78e60783a45f}	2026-12-22 15:13:18.496
b5d98aed-cb25-4951-9114-4798892832ef	eb7eb996-701e-49e0-bb74-af50b1a2ef0e	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	4	Чіткий цифровий знімок без седації	Артем дуже обережно зробив рентген нашому маленькому Ремі й одразу виключив пневмонію. Зміна наповнювача та інгаляції швидко допомогли.	2026-12-22 15:12:40.778	{ad1a5318-5c8c-4f4e-b895-8ebb0acd01f2}	2026-12-22 15:13:18.499
9bc2a65b-eef4-4793-9bb3-2c0b19a0dc83	9089abd2-f89d-447d-8d8f-3864417133a4	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	5	Щеплення пройшло непомітно за смаколиком	Дарʼя спершу ретельно оглянула Арчі, виміряла температуру, пригостила паштетом і непомітно зробила укол. Усі печатки в паспорті оформлені ідеально!	2026-12-22 15:12:40.782	{29c6bb9a-f97e-40b7-afeb-e0dc67c9401a}	2026-12-22 15:13:18.502
7e15a820-91c1-42db-9bfa-cd0244f04757	902fbed2-8136-4cda-beef-e1d08d12f058	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	5	Чудовий реабілітолог, Оскар біжить на заняття з радістю	Сергій знайшов підхід до нашого непосидючого бігля з першої хвилини. Вже після першого сеансу й домашніх вправ Оскар впевнено спирається на лапу!	2026-12-22 15:12:40.786	{e17bc031-ee6e-4f2b-a60d-e1c517e39a43}	2026-12-22 15:13:18.506
0df190af-d188-48d9-8d1e-b6b359de567e	4d3b557e-3755-4ff1-8727-509fedf5f7d7	c4cb3a71-df86-4a5a-948c-a74b436f186b	5	Компетентний огляд і доброзичлива атмосфера	Олена приділила багато часу відповідям на наші запитання щодо харчування й профілактики сезонних інфекцій.	2026-12-22 15:12:40.79	{255b2198-72fc-4f35-b42e-f351a965d956}	2026-12-22 15:13:18.51
b611e925-07ac-4856-a0ca-ecb639882c09	8f9f219f-4874-4750-814e-df0538b8220e	9200ecef-bd06-40f1-8316-5c922da4636a	4	Швидка й чесна консультація хірурга	Андрій уважно оглянув лапку Сімби, підтвердив що ранка вже загоїлася й не став навʼязувати жодних зайвих процедур.	2026-12-22 15:12:40.794	{81a587c9-dcb8-4849-bed6-2eefa9990ebc}	2026-12-22 15:13:18.513
d1ee41fe-66cf-4c73-9d6b-f334974fe1f5	9089abd2-f89d-447d-8d8f-3864417133a4	bd075ac4-2185-4939-ab5f-d1b65749e678	5	Дуже корисні поради щодо безпечних іграшок для зубів	Ірина вчасно попередила нас про ризик сколів емалі від твердих рогів і підібрала зручну зубну щітку-напальчник для Джека.	2026-12-22 15:12:40.799	{255b2198-72fc-4f35-b42e-f351a965d956}	2026-12-22 15:13:18.516
a90d43ee-4af4-4256-8d31-08a211bbb17e	f8e070e2-2fa6-4efd-b370-8852258e5cdc	8abe4f2f-2676-43bb-8753-e16deb4bebd4	5	Уважне вимірювання тиску без хвилювання пса	Дмитро дав Роні кілька хвилин освоїтися в кабінеті й лише потім пʼять разів виміряв тиск манжетою для точного середнього значення.	2026-12-22 15:12:40.804	{255b2198-72fc-4f35-b42e-f351a965d956}	2026-12-22 15:13:18.518
\.


--
-- Data for Name: schedules; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.schedules (id, "vetId", "startTime", "endTime", "breakStart", "breakEnd", date) FROM stdin;
3a422b0e-4892-4676-97f5-593752168d4c	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2026-12-11
eb5b89f5-4c8a-45cf-87a6-f85354e8a292	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2026-12-12
1d05ed1e-7361-4dfb-ac1d-534be1d50980	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2026-12-14
60f5ae9e-de7b-4345-894d-a45653591483	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2026-12-15
e02b6a02-068e-4f77-bf49-88304d55ab6c	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2026-12-16
e42f1ce8-e0bd-41e8-9129-a09a452c5cd3	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2026-12-17
bc158815-6d6e-4bc0-9bd8-f8c01c0770c1	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2026-12-18
d8fe58ec-5ce1-46ce-8b9b-d0ecfb03656b	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2026-12-19
6a662406-0c41-4621-93cf-68bed70c75a0	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2026-12-21
9a5b7515-0efe-4a01-ac94-198d331e5341	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2026-12-22
417a52a7-842f-45a1-823d-ec6cf19e0f53	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2026-12-23
88d1829a-0461-4a52-8d23-ef5f750f9ba8	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2026-12-24
32373cc5-e7fd-4c12-a719-8eda3e741d0f	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2026-12-25
546796a6-2883-4c07-af09-b7c46c5bc447	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2026-12-26
a753e09e-74c2-4ff1-96d8-ec96e5e0abe6	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2026-12-28
218a7d56-d986-46f0-8824-499288b53c55	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2026-12-29
62e5c8b5-90b3-435e-bd92-ee75074154bd	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2026-12-30
a1e33cd2-6c33-40e6-a750-4e313a6e4975	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2026-12-31
f769e462-2fff-48c5-8634-3465677f061a	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2027-01-01
b62bcf58-ff9b-494b-b5f0-bc187894fa61	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2027-01-02
0a3ca054-cade-4912-a202-d02c1d1a6be6	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2027-01-04
f03e3d07-80ca-45b5-bf47-14fffea5b3a0	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2027-01-05
02581cce-8424-4a22-b8ff-4c8d6522ca25	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2027-01-06
34ba8415-6e38-4c8b-8418-05fc2bdeedbc	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2027-01-07
7b98895e-8203-42f9-8112-8b61b43ccb5d	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2027-01-08
8b6aaab0-9622-45b8-8a21-914f1f440b2f	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2027-01-09
6bbaddbf-fc0e-43d3-91a6-e7a164c46e0d	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2027-01-11
2998b38f-be24-49aa-ac28-d260ff8b4031	c4cb3a71-df86-4a5a-948c-a74b436f186b	08:30	17:30	12:30	13:30	2027-01-12
0adc62b8-9caa-4468-8a98-337827beca5e	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2026-12-11
c7974ab6-725a-442f-9d60-6bf7124478e2	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2026-12-12
82315194-c426-490f-ba0d-0215569cec5b	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2026-12-14
2b55e08f-3792-4458-ba69-59a66f4363a5	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2026-12-15
96cf6e27-530d-437f-8edb-000efe2f48a9	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2026-12-16
5b7c0aab-6cd0-4cfa-aa49-3fe9eb127e6f	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2026-12-17
687e7282-1966-4d70-83ad-76d87af73a3d	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2026-12-18
62c61b62-81fe-471b-a747-d1960c681ab3	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2026-12-19
ef4e6edd-cf85-4d88-9919-6b5a9b439e7a	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2026-12-21
2585fa05-38c9-43d2-854d-86c387d7412d	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2026-12-22
1b2a98cf-7c3e-4317-8101-816ed77dbf40	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2026-12-23
a487c271-c0d8-435c-884b-262525d6c931	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2026-12-24
19e3f9dd-bc01-4595-bc82-b0ec4b62b666	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2026-12-25
6e7acbb2-bd7c-4082-9908-d803342dcc8c	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2026-12-26
97fc5ba7-f567-484a-a949-2d4e32a28ab0	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2026-12-28
cb8f2bbb-4109-4be0-8fd0-419970be5bb5	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2026-12-29
acc72f97-f798-4e41-acc2-58847b7ef4f9	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2026-12-30
09ccca36-a00a-4179-8449-0a75975a088e	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2026-12-31
67f9f51d-3e25-4d31-8a07-12245f7739ee	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2027-01-01
7903dcba-c9f3-4ae4-bd2e-08546fd4586d	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2027-01-02
17d29144-c0a9-441d-bbee-f9eb7532b8a6	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2027-01-04
d6cd6bbc-7a11-4088-a598-e6837ff25e80	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2027-01-05
ed3a5f8e-2ae4-4fc5-bacf-7a5c57cc8e7c	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2027-01-06
09d429e7-0975-4c07-8b88-f6bad87739c9	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2027-01-07
c419cb51-30db-4655-bb02-78492a166362	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2027-01-08
a562a299-c91f-477f-842c-fa41a9a74efd	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2027-01-09
03ba7506-5427-4739-86db-ea3a540f40e3	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2027-01-11
3d37d982-dfc0-4b7f-8951-9d80a8836ac9	9200ecef-bd06-40f1-8316-5c922da4636a	09:00	18:00	13:00	14:00	2027-01-12
897992df-8b4e-438d-bfae-29726d9d4d46	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2026-12-11
d2cd8f38-6e09-4085-990a-402a6cd62a8d	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2026-12-12
197171c6-d520-4b09-ba64-a77a0c7f8301	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2026-12-14
65bc78f2-df2f-4656-b6f7-f9bd0b496c4b	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2026-12-15
c3f90489-0a98-4df1-aedd-931a4d6b1531	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2026-12-16
2f0efb26-1168-44c7-a98a-c1247574428e	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2026-12-17
3019de48-14eb-4572-bf83-e7808eeab3c5	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2026-12-18
4e4410b7-12b2-4abc-a575-7f568ba1c30f	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2026-12-19
ea2b0769-92e6-4ba3-962c-6404b96b7c0a	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2026-12-21
0f0968b4-957f-42b3-b41e-45946965e974	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2026-12-22
90d84840-6892-41e0-b152-31a14160445b	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2026-12-23
9b229add-9d9a-4368-852c-4ce0beeeba8a	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2026-12-24
7f3b6cab-ba2a-4f71-8373-e6ec6ea3e4fe	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2026-12-25
5200b955-da8a-47f2-9d18-ab057d0f16b4	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2026-12-26
beed74b0-9c06-49c0-9df1-92b96b87c553	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2026-12-28
7791f0d7-d204-47f2-ae6e-659c0f376982	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2026-12-29
207db3b2-075b-4bd0-a023-e1a43f96bfa2	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2026-12-30
2a850073-4ecf-47e8-b546-7d8659852081	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2026-12-31
a1908f87-857a-46de-99e0-a86475ef796b	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2027-01-01
3db6f02e-6ff8-429b-97e8-d8ba798ced96	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2027-01-02
f2b8ee12-3c15-43fc-85a8-59a9fed300b1	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2027-01-04
96af4758-30b0-44d0-8ae8-258d780b7170	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2027-01-05
4cee11c3-9941-4345-81b2-44741e44a7b2	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2027-01-06
e48fd1b9-4805-4734-8f24-2abfc672d39c	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2027-01-07
f0705095-996a-4e0f-9be4-42f1beda9cde	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2027-01-08
ade3cf31-61da-4abe-8b65-3f47efbef706	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2027-01-09
08805e7e-effd-47e9-9053-cd5bb1b0c709	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2027-01-11
fbeadfd7-d596-488b-a37b-841835ba6b6e	bd075ac4-2185-4939-ab5f-d1b65749e678	09:30	18:30	13:30	14:30	2027-01-12
c8047b89-16fb-4af3-b040-b9d6fdcf2083	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2026-12-11
3e948871-24de-412d-9466-15bfa280ab3d	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2026-12-12
bb3804af-a664-4572-88a2-f19e2b3e49b6	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2026-12-14
ab1ef222-5b86-4145-a23a-4661157c7f4a	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2026-12-15
4fe75a55-cdf2-4c1f-a152-783621c53848	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2026-12-16
5675223b-885b-4c3c-afb8-f33d669a830f	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2026-12-17
a8e1c89e-36a4-410f-8fab-a2166afa3257	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2026-12-18
87a36fc3-ba26-400e-999e-b805b4c83937	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2026-12-19
0dc11b44-e827-49eb-a65e-b4880180d491	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2026-12-21
d4d48a06-ed73-4c7f-a2bc-7cf256372287	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2026-12-22
21434d24-66e7-4731-bccc-006325cb30c8	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2026-12-23
8d88dd7f-8b94-4c7c-aaee-8cd961375d08	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2026-12-24
c47bcb02-6bf8-4926-a853-93deb1482db4	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2026-12-25
e3fde47b-ce24-42eb-a4e2-4d9fd814ba33	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2026-12-26
e467bc17-de9d-4b76-b098-5801524ef334	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2026-12-28
d02716f6-aed7-422d-8658-37b1fcba5d24	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2026-12-29
2cfa8bb6-e5a0-4598-8622-730e4e14730a	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2026-12-30
7b52b498-770b-4a10-9385-53435af04d9b	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2026-12-31
b61da292-ead6-4ed7-b324-f48b7f171a80	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2027-01-01
5d3bd940-3516-4434-8b55-a7f573d860fe	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2027-01-02
9641804b-3481-4e5e-9ff6-1e77a46814eb	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2027-01-04
432df46a-a403-4c4f-b352-3567ca78b3e4	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2027-01-05
8a42e86e-426f-4c0f-90f9-761b597423a2	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2027-01-06
bd8dbd33-b5b6-4c09-8f0b-5f9a2a3352cf	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2027-01-07
6f9e9f97-5fd8-4467-ae15-e4920a83fe00	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2027-01-08
88619a75-d651-4f8f-a937-ca2c87d477a1	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2027-01-09
fe5b5ba1-dee0-4663-bef0-7c43d9789178	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2027-01-11
4f0659fc-974a-410c-a8f8-a12811284c77	8abe4f2f-2676-43bb-8753-e16deb4bebd4	08:30	17:30	12:30	13:30	2027-01-12
7939cc97-fe90-4b23-ae12-1d07782cc3a1	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2026-12-11
379da4cb-3bbc-4601-a196-7d062823bec8	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2026-12-12
0e8962a6-9daf-4e84-9b05-432de3a15be8	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2026-12-14
41d2cba8-caae-41fd-9650-4c3df1e88207	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2026-12-15
56e895eb-5bfc-4cd7-8b4b-b4b48c731b34	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2026-12-16
ad523c3d-0d83-44dc-8acc-108e6e50e830	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2026-12-17
bfe71e43-4054-467e-ac62-129152f59145	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2026-12-18
0ebe1a1b-c656-4257-9f09-cd442f9aa1ff	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2026-12-19
ddade5ae-0d3d-4725-967f-0d214668e634	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2026-12-21
6c108f50-d370-4e81-9ec9-6d907f784456	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2026-12-22
868899ae-82bf-404a-93a8-831e942879ee	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2026-12-23
6573e537-3468-4fd4-9296-677eb09845ef	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2026-12-24
11a5e01f-75f4-48fe-8e8a-4aa4c4c9a40e	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2026-12-25
044f85a2-997a-41a9-964e-55c8da03d6ad	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2026-12-26
db45b365-8eb6-41ad-b129-358736bbdef7	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2026-12-28
efdd1356-60f7-47ed-af18-3f79dfdf40f9	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2026-12-29
6d715a00-f6d5-40f7-93b8-31e5a725f49b	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2026-12-30
2e7df7a3-a00d-4ca6-8d89-7371d134bcf6	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2026-12-31
3567513d-f7e5-4257-b5a3-aae85449832b	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2027-01-01
ff64c699-dd63-45b6-8e98-c20a7c7ac4c1	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2027-01-02
27edf592-d2e4-4544-8929-4fe5e67711da	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2027-01-04
dc32bd08-b7a6-4546-be37-ff06f17bea26	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2027-01-05
de5a8c23-1086-4fdb-9dc4-8f106f659cd4	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2027-01-06
af384698-8c97-4099-8867-7dbe26a3b0a2	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2027-01-07
745748d3-26e3-4e46-b4fc-804030aa2170	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2027-01-08
85c9a472-bc9e-43f2-af31-c86a4c235136	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2027-01-09
0bc334e7-999c-44a5-8b10-22c82fb65735	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2027-01-11
7e059f39-0e3b-4ad0-b416-8fe5ff67669a	99b81427-7278-4d8f-a3f4-45b9cf773e8f	09:00	18:00	13:00	14:00	2027-01-12
a36a7cf2-2cea-43a4-a54f-f8b524d4728f	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2026-12-11
8581761a-7a33-46e2-aa74-d1a95110e0c2	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2026-12-12
a10ad260-6b92-4296-bd2f-5937811e39a8	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2026-12-14
4f3caf90-63bc-40d4-ba0e-c7c4b13a01a2	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2026-12-15
895e59eb-2e2b-4c90-95a6-a0a291931499	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2026-12-16
546047e6-224e-43b1-9ef7-4fa0590ed036	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2026-12-17
6b97403e-f88c-463c-a29a-b958d588fb07	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2026-12-18
7388141d-f862-4036-83ed-2516ef6eb0bb	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2026-12-19
8735dec9-c858-46e9-820c-ac08070392d1	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2026-12-21
9bf36fa6-9f4c-4f94-a244-2179e49ba467	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2026-12-22
49e83874-fa86-4309-ac40-4bb8a2239a34	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2026-12-23
02b68e10-a1bd-456a-8b3e-5cd8470b910d	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2026-12-24
d997cf21-a300-45f5-95bb-edf87eee5be5	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2026-12-25
7268899b-3e86-47ff-9d7b-6c56bcd975e9	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2026-12-26
76c298a5-7b9b-4360-b324-f88032178287	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2026-12-28
5a4964d1-6a36-4fe9-bd41-79bca3f3231b	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2026-12-29
7944923b-c0e8-4213-bd98-f148f25015c3	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2026-12-30
98e619c6-e230-4093-a617-1189796d7019	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2026-12-31
05f8857e-9874-4dac-be59-6834f1149d56	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2027-01-01
e6ffd6f1-a663-4468-a5ac-703ca3d1f1ae	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2027-01-02
5f3c9a5f-4a70-46d8-9513-fa3dbe7000f3	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2027-01-04
5a4c9df8-19f8-4c11-a3c0-b73a315de42d	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2027-01-05
e318eacd-9468-497a-8d01-0b544d089d6f	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2027-01-06
a49340ce-47dd-4f09-b45a-2a18b80fa061	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2027-01-07
34041d65-c79f-4e72-9d25-04ebd80d56b5	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2027-01-08
fef74540-d9ea-4ce1-91f1-1739913f3f24	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2027-01-09
388e1dac-3ff5-44be-a06e-a0b5b7ee0f37	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2027-01-11
2873b99f-b267-4746-a0bf-6db604ab1472	b68037ae-a2d7-4d63-8896-2fb033ee2f71	09:30	18:30	13:30	14:30	2027-01-12
60033121-a206-4b04-a863-ccc04e1c74b6	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2026-12-11
47b74262-460e-4da4-ad34-1fa023ebfdad	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2026-12-12
7c94ba17-74a4-4b6f-b10a-8511aad0a2b9	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2026-12-14
48ffe4b3-de5a-4de4-aa1a-b6b382512a2e	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2026-12-15
b86fade8-84fe-43ff-903d-cb72dc7520a1	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2026-12-16
6febd239-0bfe-403d-9d58-db02bba8fd72	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2026-12-17
6cede84b-70c8-4fec-81dc-df939d40741e	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2026-12-18
8ef012eb-3917-4e95-8cb2-415dd4e2fafd	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2026-12-19
274dff4d-00bd-4c52-9d02-7ece844ca79e	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2026-12-21
5beb8762-3dc5-40a5-9952-72f0c4231b2c	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2026-12-22
2af65079-d16e-4956-afd7-4de934d733bd	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2026-12-23
b8646719-05e1-46ca-9269-07f99a2fa0e0	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2026-12-24
439bf067-60a8-4242-bb5b-043a8f191822	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2026-12-25
b777af7b-7f9b-4e58-9423-3b3e08faaa88	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2026-12-26
a5f3fcad-3403-4fdc-8ce5-ea62048aa924	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2026-12-28
b423088d-7346-4cb8-816c-33956fb214a2	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2026-12-29
2fb42753-6921-4350-9d0b-ac27265efb0d	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2026-12-30
afba18ca-61a8-4911-bef4-ee68a5a89059	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2026-12-31
3f164e29-e849-4f7c-b426-9d8a6bc6b0f5	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2027-01-01
1954d7f1-e73e-40e7-9f57-920ca05f1a05	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2027-01-02
6dac55b7-6fa4-4a7f-a80c-f0e44e58c630	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2027-01-04
a260cbee-7a48-4e39-9733-012646b513ce	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2027-01-05
d8a65c23-c70d-45a0-aad8-3f6259cec059	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2027-01-06
05333d97-0613-40b2-a87d-1a9e326b481e	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2027-01-07
3e2b41c2-41b1-45b6-ad17-1767f2d74da0	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2027-01-08
00aae38d-1c45-4842-82ef-f36adeacb780	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2027-01-09
bb87bda7-0145-45fc-affb-5810517ffd2d	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2027-01-11
65b9bf3d-30f0-4efa-91e5-ee71f47cab5d	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	08:30	17:30	12:30	13:30	2027-01-12
3913e2a6-8a86-4e36-8ef1-618e72e333ec	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2026-12-11
ae21ce80-a8dd-4e1e-87bb-306f209b5ab2	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2026-12-12
26696fa3-ab35-4bc9-a67a-6dceb21e6929	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2026-12-14
aa6f35cb-509f-4607-843e-6b0f21a3192d	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2026-12-15
1ce40b70-65e1-4dd1-8457-58ba414fdc01	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2026-12-16
effd21d3-b490-46b3-8581-788ab60aca68	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2026-12-17
2f681e5a-af52-4863-9666-f7ca3b46795b	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2026-12-18
27eb6ac4-dac7-4511-a35f-0c1432815bd1	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2026-12-19
6a95513b-a249-4c72-92b2-4e6f41ea46c0	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2026-12-21
671d23c9-718b-4aee-a5d7-105dbb3b4254	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2026-12-22
6b78114b-af23-4110-81aa-072954264b71	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2026-12-23
80a197e6-04cf-4a36-aecd-dbdb058ca216	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2026-12-24
aad6877c-f1e7-4d4f-bdec-cfde6806365c	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2026-12-25
7da3664c-36f0-4820-b139-2f049bd28b92	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2026-12-26
db5e118e-f07d-4f03-bfe3-8b1bbdf7c74a	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2026-12-28
29ff62dc-5736-4c8b-bdb6-4f3b1d2fd534	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2026-12-29
a52d3829-0a7f-4452-bb5e-e5c81bddbe23	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2026-12-30
cd292c0b-0a21-43fc-99f0-408e78a1da90	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2026-12-31
31e3df3e-60df-445d-88a0-71331eb79abf	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2027-01-01
5391e1e4-332d-45df-b4bf-437a2ad2da7e	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2027-01-02
c68bc5d9-d1c4-4e84-9ee5-d9f60d6ccb30	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2027-01-04
0907e1e3-4c20-4e7e-a437-c951bbc9456c	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2027-01-05
3ea367ee-5963-48e1-80ec-86ebc1856e09	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2027-01-06
7d30c951-632d-4f7f-901d-7e8d4c2c0f58	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2027-01-07
eeff0071-f074-4a46-8116-7a49f4a32b6a	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2027-01-08
c8d47907-8063-4b53-9576-105f1eeb4df1	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2027-01-09
ba37bb73-d71a-4e18-b0e5-b16f771b2175	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2027-01-11
99cfb36b-0592-415a-a4d2-901b1ddcd8b3	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	09:00	18:00	13:00	14:00	2027-01-12
d7fe4bfe-e9c0-4cb1-b0d4-f510a124b857	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2026-12-11
341ac7af-72d3-4230-9e1a-1e87595bc1f0	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2026-12-12
869c0104-7c7c-40c3-8066-65f6a1003628	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2026-12-14
9bbd0616-addb-4b13-ab34-9c136827b394	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2026-12-15
026b630c-c8da-4557-b024-ec0119a34381	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2026-12-16
1cf21108-7fd0-4699-bc28-394eac363197	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2026-12-17
20d36ea5-87d8-4d58-bc47-448b4c1af997	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2026-12-18
b3d7370a-b0fa-420f-9f1d-30fa4c9595db	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2026-12-19
a0a5a1e7-685d-4de0-8d39-a22b13de0066	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2026-12-21
fb4cc858-1e21-4c42-95c7-a3421e7d81e1	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2026-12-22
eaa7963c-3d86-40fb-a140-84830282233a	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2026-12-23
6725779d-5110-4de3-8d0b-6220220cd527	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2026-12-24
d9588375-a32e-4386-b243-888ddfc8929b	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2026-12-25
56e8dd2e-8b27-4b7c-b21a-74163971a86c	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2026-12-26
522d1ddc-12b1-4ac0-b234-15a87e629267	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2026-12-28
8aa28b88-3950-43c8-8306-a60069bb9456	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2026-12-29
b1f30b3a-7679-4544-b645-053f0bf79798	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2026-12-30
eb5edb39-d06e-4cf9-b5bc-7be4fc8884d6	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2026-12-31
f0165a31-d921-4d9d-b91e-90ac70ae8358	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2027-01-01
834a494c-dd60-4266-ba42-7a48154f666b	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2027-01-02
f3863abe-883b-4bf3-ae31-bc7b25ef2f01	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2027-01-04
2804bea1-f468-4652-a5d4-10dda3256f17	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2027-01-05
39507349-b1ce-4efd-8fc2-157af9da4f77	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2027-01-06
828cdf35-139d-446b-8bc1-22d03de6792b	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2027-01-07
d4e634d4-9b04-42c5-9867-eb648c8e6231	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2027-01-08
1204326b-66e5-4faf-a142-b8e15e8cf6d3	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2027-01-09
d4095ad5-5f02-4db0-a9ba-51f17f5529df	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2027-01-11
5814dccd-1c88-47b9-849f-dd1ee279213d	ccba9926-a466-46e5-b4cb-e2b094464c36	09:30	18:30	13:30	14:30	2027-01-12
7613926a-947b-4b75-83e2-1a3a02cde583	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2026-12-11
b86118c8-f103-4b66-a374-bcc1b500485e	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2026-12-12
54fc01ec-1b6f-4cc1-99f7-9f46cce876af	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2026-12-14
9b0ff457-5dc9-4dec-9bed-a30a0a6e1019	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2026-12-15
40e7c4cf-26b2-40c4-b661-fa60111d9de3	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2026-12-16
ca51f617-fa52-4b4f-9d8c-636155c8cdcc	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2026-12-17
48878fa0-5dca-4992-b98e-5ef4ed0ff02c	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2026-12-18
0e7ed34c-618b-4324-98ff-800b69d2ddca	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2026-12-19
7ec6a04a-d318-4108-b0d7-6f40a0193edc	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2026-12-21
0a4530a7-66b8-437b-83dc-d5780bbf16ea	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2026-12-22
ae079baf-1c32-451f-a37a-ce7dccbb76cd	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2026-12-23
6de3765f-0548-428b-9207-982c20c44b01	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2026-12-24
57e5eea8-7e7d-4282-a9d1-86dabb247c76	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2026-12-25
3d894a3a-15eb-4304-9d5c-f82b385b4fbf	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2026-12-26
fbcaff39-0be9-411b-85d7-da78bfb70f06	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2026-12-28
6845f451-e2be-4e03-bfed-9550c2fb3be5	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2026-12-29
97a3aaba-5f3d-436c-8daf-5f1fea154653	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2026-12-30
fad4db2d-0c64-4e17-8bf7-53db50b5ee85	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2026-12-31
535c26ee-6e9d-454b-b5eb-3973d99b2f85	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2027-01-01
a20ab8b1-95d2-40f2-beb4-dc9c3fa00e19	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2027-01-02
dd372b92-9303-4381-95c5-7f618234700d	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2027-01-04
15851c50-f08f-4d59-83ce-56fbd912a4d6	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2027-01-05
8073da4e-66c4-487f-901c-979d37132e2c	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2027-01-06
4f1f3955-2ceb-4e88-b574-32adc3e3e3f9	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2027-01-07
d3adb276-185d-4568-ba68-79d72fdcd745	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2027-01-08
f920b0d0-f1a5-4d16-b731-874a1f48f4eb	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2027-01-09
aab4f3d9-7837-463b-9ff0-3ff308e4905b	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2027-01-11
080a43ef-6287-4f7d-b99f-55ea79b617e3	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	08:30	17:30	12:30	13:30	2027-01-12
9bf8610d-6e82-4ec2-94c9-26a91b8f5a13	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2026-12-11
f8009d99-c0dc-49cf-a8cc-db54a9882367	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2026-12-12
903dae48-97e5-4b91-a61d-79d6d629493e	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2026-12-14
41662a16-6fa9-4760-864e-96d129b3b48e	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2026-12-15
944ad7c6-0555-4006-ade2-1d96bd149ed4	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2026-12-16
b93368ab-044d-42bc-a6b8-0745b6ce8280	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2026-12-17
e52509a9-9c54-4cd3-b86f-ae45f1479ae4	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2026-12-18
e8fe18c2-ae7d-442c-8b8a-ebbd0a3229a3	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2026-12-19
79ece15d-b445-4bfb-866d-03e06e82c67b	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2026-12-21
cddda53f-d917-44a7-90cf-8e67ab60c210	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2026-12-22
9de33f77-04a5-40f8-8a46-d65158a09f93	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2026-12-23
160b540a-f598-45c4-9a6a-c1fdd14e3c75	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2026-12-24
076f256b-6297-4888-848d-33137add0904	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2026-12-25
a9d81c14-44b6-407e-8158-9570227bfff7	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2026-12-26
c69fd8e9-c6b3-408e-843d-d4f92dfb9ed0	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2026-12-28
cb22a0a4-1a30-4615-9dbf-4a784f77f84d	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2026-12-29
91b1460c-778a-4184-b91b-77b09f22a3b9	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2026-12-30
47f27305-b670-422d-a959-787344732f3f	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2026-12-31
4fc0e104-e897-463c-81c9-0e693684a91f	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2027-01-01
25ed28ce-b89b-4a12-9373-7eec8639c9d3	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2027-01-02
75d7b531-5a53-4769-857a-353b03cdea5e	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2027-01-04
e5011164-a6a9-47d4-81df-3b3f3018d9ad	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2027-01-05
516b63cb-5aa2-47ce-b674-30bdbf839b5b	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2027-01-06
275439f6-bce5-4aba-827a-16d478787ac6	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2027-01-07
6a4f88dc-440e-4274-84ca-df82d82e6953	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2027-01-08
0c6f702a-ec3e-4fb0-a28a-2ab3a633eb08	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2027-01-09
98ccf400-f47b-4a39-acac-8a9984942f32	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2027-01-11
7c5742e2-82e1-4c16-9e11-c32eb00bfe59	40560969-7271-4ae5-b526-6e8c6ebb2e35	09:00	18:00	13:00	14:00	2027-01-12
34087162-ac7b-4629-8f24-f2f84eb2fa7c	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2026-12-11
3e70299a-7545-419d-9b8e-0ed9806937ed	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2026-12-12
f341281a-fdb3-4382-9ac6-bddf67177f5e	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2026-12-14
6ab7366a-a856-463b-a708-08112b5caa88	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2026-12-15
6a7c23bb-7a60-42bc-8b01-8d067810ecfb	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2026-12-16
76268beb-590b-4f77-a5b9-f27f6db7b497	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2026-12-17
b68e3a93-96da-4da9-b72a-f9c5e50c0194	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2026-12-18
e3579b20-8895-4548-be60-126a51a54d63	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2026-12-19
99ab1f17-6226-490f-ab46-a2d89801d959	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2026-12-21
369e988b-e883-4d9c-8da9-3ad968996f86	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2026-12-22
70deac78-8a09-474c-8e51-32fca29b8230	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2026-12-23
1246bb7b-24de-4c3a-af93-85a4c62b86b1	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2026-12-24
d691f675-4218-40a5-9664-19d9d49f5c69	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2026-12-25
d6610e5f-6ece-44fa-ab2e-baf323aa5605	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2026-12-26
013a99d3-b15a-46d7-959c-321f65875221	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2026-12-28
03b8aac4-7364-4adf-8766-b782e0cd7217	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2026-12-29
ac147c72-a39e-42a2-a310-9ddc0ddf486e	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2026-12-30
f4f2a1ba-592e-4686-a770-2cd167fe3e9b	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2026-12-31
edf6473f-d0e4-4b41-b4f2-0d7b526819dd	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2027-01-01
d9d5c708-674a-43c6-8ff6-11f14092ecd3	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2027-01-02
daaeec00-aad0-41e8-b344-25fe0dd88e34	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2027-01-04
4318167f-f5cd-46d8-baa6-5046b03430d5	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2027-01-05
4ea7c52c-9a8b-4e42-b6e2-f3bcf7277459	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2027-01-06
173ce37a-ac15-46a1-bbf1-5c1f3437acf7	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2027-01-07
db9938c8-cfb7-43dd-bdf5-30ed04f33ce7	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2027-01-08
aaf3a0e6-5696-482e-a753-3dabc3eda9b5	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2027-01-09
0f8339f8-41da-45a5-93c9-62402b79c610	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2027-01-11
8756a775-000a-4a0f-a119-39931170ad09	57a74971-80e4-42d0-a66d-70872b013155	09:30	18:30	13:30	14:30	2027-01-12
d5617f9d-99f0-42f2-9f31-f51871fb6ea3	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2026-12-11
3b1be453-1ec1-4838-b81e-6fe1b5c0b2b4	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2026-12-12
f915aeb8-00aa-4bb0-9ec0-57e3089471d6	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2026-12-14
1e93b881-c3a5-4321-9915-1e8f53c99f5a	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2026-12-15
86e96425-4d9f-42f3-b645-ed0f130aa50b	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2026-12-16
936e29e5-4bb1-4ac4-a292-2d9b19b0f62c	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2026-12-17
b35df299-ab13-48d5-81c2-c7bbb3335e4a	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2026-12-18
08c4ad3c-9093-42ed-ad51-62cb8375d700	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2026-12-19
07489818-4a9f-43b6-896e-0184906b205f	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2026-12-21
53162fda-f115-47a4-9443-3eaadb8f4818	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2026-12-22
5158c542-4b2b-459d-b34b-58c24e0dc2d8	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2026-12-23
6d9db2bb-3932-4051-b6a9-35f4f2b43747	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2026-12-24
03509337-5b1d-4ec2-8930-04e2995d7213	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2026-12-25
286b436a-2523-40a1-82ef-9394799f48a2	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2026-12-26
d210a303-201e-49dd-8b01-88ca01f173ce	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2026-12-28
dca804f2-7d37-44e9-925c-512a8be8d520	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2026-12-29
9fb2800c-8b97-44ad-ab84-1196cc8bf870	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2026-12-30
f7ca2c22-b88f-401f-bfca-752cbcdccbd1	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2026-12-31
05885882-bfdb-4fcb-9d7c-f352df5aaa18	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2027-01-01
9336ed04-ea46-4cfc-8f04-eeeeeb84b9b0	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2027-01-02
ee4e30b7-1ac7-411e-af09-2e80daa78d9c	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2027-01-04
6c229004-ed19-4738-8691-836bbc1842dc	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2027-01-05
b35c3573-f496-40ca-83ef-ab09bae68854	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2027-01-06
71bf986d-6b2c-41e1-a4a6-0e37677fc460	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2027-01-07
54a49e93-3e58-466b-874b-1731901174f8	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2027-01-08
1f8f00d1-6886-4431-9cad-01a3f00926ba	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2027-01-09
7c3d3120-0ac4-4508-b9ae-7e2cb42f75ef	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2027-01-11
6cd7bb1a-e2da-42ca-aec2-5e4336c5405c	f77f0971-4488-459e-8c0c-b9631e47fab6	08:30	17:30	12:30	13:30	2027-01-12
9b84b4b9-ee15-4c51-b08d-be79ad50bad0	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2026-12-11
2ca2bada-1857-47a2-9143-23c762e660c8	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2026-12-12
8263751c-b6b2-4017-a9b0-2a7181dccfb8	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2026-12-14
3babfd44-9754-45d4-b36a-a1b32d725ac4	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2026-12-15
f512599c-b5d9-429b-a609-5a3a3df1d0e2	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2026-12-16
7e87bfb2-6a1d-4820-af6a-e735abd8accf	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2026-12-17
bb0bf0b2-fedf-4aa1-9eb4-b7429c215000	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2026-12-18
ebcd000b-1d4a-4d8e-917d-b9cc4bfc27c5	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2026-12-19
fac781b7-3181-4a5c-9598-c94c80c75aa8	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2026-12-21
bc044a93-865a-4d9c-895f-47c7c6232c07	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2026-12-22
d3ffcc0a-93dc-40a4-938e-225a88ba91de	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2026-12-23
c87975ef-8503-45f9-9500-cb5c7b59fd1d	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2026-12-24
4f8df607-b5f6-4025-9500-07b724cd9c36	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2026-12-25
817794c9-a331-45cc-b78b-c72850eb7f97	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2026-12-26
34a2dc49-c00d-4ab5-8afc-dc7034ff0d31	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2026-12-28
4b54fcab-5731-4b62-8c3a-b3a8694db3e2	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2026-12-29
b266a064-b889-41f7-a0af-edd28774c9bc	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2026-12-30
b163338f-6b31-4c3e-80b6-c441f6e5cc73	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2026-12-31
83242368-7e3c-4579-9756-e4b97be3eac6	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2027-01-01
a9a6f64c-24c6-4fb3-baa3-c3c431519705	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2027-01-02
1df90d14-d24d-4e96-bd38-60ce31532fe1	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2027-01-04
f89b39a2-fa12-4320-a6b0-49047d0c17e6	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2027-01-05
28bcca4f-2bbd-4f5c-b3a9-0c5913b4651b	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2027-01-06
64097306-530e-4490-bc49-217b079d67c5	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2027-01-07
5e3bce7b-ce7a-48a9-9038-30920171a400	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2027-01-08
3ae08b6d-09d6-47a4-87a7-71c388398f4e	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2027-01-09
0433ce9f-a185-4c3b-9502-f1f63fb39145	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2027-01-11
afc1b03e-ed99-4ffc-9f81-964e3f97e337	11a1d7c4-29b3-45c7-8d27-86b0deec24f6	09:00	18:00	13:00	14:00	2027-01-12
9ea4aa2c-24f8-4234-ba14-ebf6b181a0a2	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2026-12-11
2fd571a5-5e53-4134-8127-cddd8dd9f940	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2026-12-12
def2cf3e-caa8-4aed-b977-02621adedf65	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2026-12-14
ad25158b-e652-4dd0-9a63-3b042760939e	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2026-12-15
6293bac7-4472-48df-9c31-8a1785e27760	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2026-12-16
a3f779e7-bea3-46eb-8256-50f74ef16102	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2026-12-17
d5d978aa-6dfc-4abc-b3c5-6868ee15487c	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2026-12-18
bb42498e-b76b-4c76-88f8-8c689203379a	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2026-12-19
0a93ee45-4f9e-4708-b938-2803ad8e6d86	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2026-12-21
04b5c3d6-3408-4c38-b2b3-05210c1f2924	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2026-12-22
428ff15d-65da-40f3-a18b-dee025a46ada	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2026-12-23
015e1dc6-42df-4553-ad87-312d321b7d7b	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2026-12-24
43c459db-0a7c-425b-9912-4707b9912a79	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2026-12-25
5a415f59-dfa6-421c-991a-061fec514ab5	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2026-12-26
b9deade9-4c12-4b45-916a-bb4842ff59fb	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2026-12-28
79fe8e36-2473-4f0e-8ba2-84ec5019bf87	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2026-12-29
1ada56b0-8b2e-4efa-a98e-95dc4f50ffcd	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2026-12-30
27b3a760-e1aa-4f09-807d-2ea3902b1238	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2026-12-31
4ac4b4b1-2f95-4169-ac3f-5f11d09412c7	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2027-01-01
afa9486a-f207-4d7a-b377-b290ad4589d7	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2027-01-02
d454f858-3e1c-407a-8d2c-c1659238e64f	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2027-01-04
c16032aa-a03e-4fa3-a157-a961728457f8	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2027-01-05
b282f600-ca95-4e1f-b3b8-ad1f89a56369	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2027-01-06
8b8b8bdb-dafd-486d-a5ac-533d10843870	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2027-01-07
a673900f-37ae-43cd-89e5-bec192dfb3fb	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2027-01-08
3333b51c-70f2-4353-bd7e-04a4e49e7a48	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2027-01-09
91a13327-7994-4039-9798-8d98e2d42d15	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2027-01-11
b79dae95-8f81-48e3-b787-8a08347695b7	68912f25-bfed-41f4-824f-79b83d6d9577	09:30	18:30	13:30	14:30	2027-01-12
55743c16-5c21-4493-bc20-c32ae27e2b81	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2026-12-11
8d336f33-a659-41ea-aaea-8bd9dbd49ea2	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2026-12-12
8eee4ae3-ff54-4e1f-9591-fc876f76006b	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2026-12-14
becc9b24-8252-4391-b827-32365bb41fb6	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2026-12-15
8e1dda08-e248-4b3e-a411-020de3c97b84	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2026-12-16
2b885685-849d-4ed1-8823-93f487397c28	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2026-12-17
6b1750e7-8528-44b7-a803-682d4bddb5c1	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2026-12-18
2fcc50a7-b569-44b8-aadb-f6790bc6affc	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2026-12-19
978e6a34-bc0e-443d-9ff3-8e678dc084f0	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2026-12-21
d2e591c8-a470-4fad-8bb1-f2ab837bd175	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2026-12-22
1d513e88-9abd-4520-a8bc-4355a5a5bf4e	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2026-12-23
83294ace-ef8b-478e-bb77-118c40726c9f	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2026-12-24
4b917b6a-6d63-47c5-a20c-7a3bfcea055c	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2026-12-25
09e26002-4eec-42fb-9da4-163e23bf4b15	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2026-12-26
89918133-3224-4b22-8aaf-53fa499c69a9	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2026-12-28
910811b0-89d8-4af0-bbe6-ccd75102251d	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2026-12-29
4b666f4c-fb67-44a5-8b7b-1c373a10b35f	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2026-12-30
4ae265e6-a7b2-474f-915f-99713942ecc0	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2026-12-31
0e9a4814-9752-430c-b30c-698b2f99545e	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2027-01-01
66498486-2cab-4a86-a173-74064bb028cd	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2027-01-02
d3b19750-c99b-4473-8094-18cc9b68e2f5	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2027-01-04
f71b38e4-17d8-4e1e-acb6-73ae82ab3d52	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2027-01-05
5690fe81-6325-468c-a80e-318af10f8c39	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2027-01-06
95e54674-c14f-46aa-a697-9e68d8a7d459	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2027-01-07
d737af87-235c-4b1b-91cc-4cc260dc7cfe	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2027-01-08
169f30af-5209-4f60-befd-360c85dbe7af	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2027-01-09
b312e293-753d-457c-b305-8c47274f3ceb	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2027-01-11
3c40263d-0eb7-443e-8806-f770386f9c3e	7263af6b-8020-4734-b992-8116c4bfa45a	08:30	17:30	12:30	13:30	2027-01-12
550cdb5b-5d7c-43b5-8d05-e9e67c19fb5f	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2026-12-11
9a7f721c-1fd8-48cb-a7f1-1ab052f38c9b	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2026-12-12
af0112e5-e6ea-42b4-a317-62dee51358ee	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2026-12-14
2cd0d420-b261-40f9-9078-d67596c6ad91	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2026-12-15
4f7ed298-e55a-42b8-946c-a5b07bf363da	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2026-12-16
599dd300-31f4-4d2f-ae9c-39411e677a75	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2026-12-17
281544cf-8382-48ab-adf6-9b58db70359e	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2026-12-18
68f67f80-16c9-4d4d-8e64-a86117c06810	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2026-12-19
e7af064f-8cd6-4f1c-8e41-df75434f236a	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2026-12-21
80d98035-e770-4b99-9048-663421adf988	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2026-12-22
4de9da85-8d41-4ced-94f5-e96f26b60551	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2026-12-23
c300e038-5d23-4118-930b-d27731c7c33f	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2026-12-24
b8962cbf-620b-4110-bb1f-9d3900d4eca7	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2026-12-25
28bf9cb9-db0b-4e61-b691-d092a6f93aae	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2026-12-26
d9744308-17ed-4bbc-a9c2-3c571312b4c0	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2026-12-28
15120661-8ceb-4e6a-a6f7-ca815cbd668c	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2026-12-29
7bc4ea8d-6116-4306-856b-6b3978224e46	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2026-12-30
17a0dbe3-780e-451f-880d-42239d79f3f1	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2026-12-31
43c8d99e-7111-493b-9dd7-8c4662ee489d	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2027-01-01
37aacb81-6745-4dcb-8091-f43f4b09b56f	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2027-01-02
dd4dc7c3-ac70-45cf-960e-02e6b1b6a7ff	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2027-01-04
3bef3418-98fc-40c1-b891-56ee2f30e9c8	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2027-01-05
3f4b6bda-50ab-4f5a-b778-cd0bfdbaec66	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2027-01-06
63685c33-3889-4062-b9c3-8e97041007cd	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2027-01-07
d5eb9184-2993-44fa-97ab-2b3c6dbe30ae	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2027-01-08
1a31b8bf-1fbe-4de9-9e1b-8ae2510f62a4	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2027-01-09
d35eb2db-d6ab-42be-aece-ca085d5820c7	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2027-01-11
a7fb8554-74c5-449b-acb5-2772597c1010	8156db97-7ff6-4caa-a558-b62ae7e80034	09:00	18:00	13:00	14:00	2027-01-12
918df68f-d84e-4ca2-8bf5-9299cee6c18b	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2026-12-11
abe6be7f-7145-4c3b-8c0f-83dc10951e0e	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2026-12-12
ea4dde88-e661-45d8-b6a5-a8dd1297e385	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2026-12-14
28278ad3-8ed7-47bf-99c5-ed1345460323	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2026-12-15
f2974b5f-9c2e-4767-a07c-b1c5da2c2666	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2026-12-16
ba06e736-7f9d-46f4-a0ba-3192a0e304a1	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2026-12-17
b4f98d54-ff7c-4e84-b9c6-912bb05b60a9	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2026-12-18
f0465413-298c-460e-83e1-2ca86a2886e4	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2026-12-19
00a9f947-a6d2-47b4-8421-e05276878b9a	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2026-12-21
c608ec97-61f3-4d46-9751-dc1ce2ad3f29	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2026-12-22
f670f014-a1e3-4106-9184-5f42f1d0fcab	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2026-12-23
ad11c80b-c89f-4ab0-966b-d61c73ad2127	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2026-12-24
ab080e29-051f-4c0a-a3bc-89d1077d4b58	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2026-12-25
0ce5d48f-290f-4e24-8355-4741eb5734ac	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2026-12-26
0d0e6a8b-a7c6-4f76-ba9a-22048b0c7fdd	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2026-12-28
d65c3147-05d6-4d5f-afac-e73dd2416810	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2026-12-29
1580551b-2f45-487c-848b-64b9eee1dc95	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2026-12-30
deb01527-f5f9-408f-a1ae-8b8ea386c06b	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2026-12-31
30fd7251-05c5-4f3b-86db-345b642f1dd2	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2027-01-01
000e48ca-eaaa-48ed-9499-09c550a43cd8	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2027-01-02
4ba354a3-d823-4c90-8420-7653a0259277	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2027-01-04
5da2d3e5-4de8-4834-8392-ab29aeb9c254	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2027-01-05
9439f651-7640-49ee-bf54-947442b9e366	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2027-01-06
33c051dd-e0e7-4438-a353-0e63d3093bad	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2027-01-07
30dc998d-126b-4a53-9400-7a4a1092ae80	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2027-01-08
c22a7505-ca2c-4f49-8d45-403463909118	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2027-01-09
1a6bfa97-727a-4242-b65a-267171205f26	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2027-01-11
f4f76149-e4e2-4589-b8ca-b2889de54573	7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	09:30	18:30	13:30	14:30	2027-01-12
71854e73-4152-4240-b699-0969ba9d8297	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2026-12-11
abc5f4ab-0aa2-4ef9-b788-37a399572b6f	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2026-12-12
9bca7ee0-716a-4085-807e-c1abe22fa538	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2026-12-14
ed3ec122-a4de-4746-b682-565e03c2133f	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2026-12-15
96da8b0c-916d-4f5f-b8a6-3587be1f8015	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2026-12-16
bf718039-3062-4fae-84ec-41520c33d1fd	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2026-12-17
f9e1a2af-472a-4c0b-bf01-b07e66f10901	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2026-12-18
86c9469f-1001-4fc1-b181-3662d24b5b5d	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2026-12-19
b59f72b2-0034-4f0f-9563-c1d7e0401fcb	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2026-12-21
38a6bb67-6ac4-4e84-96c5-ee4395292fe5	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2026-12-22
835e8675-626b-4d0b-b6f4-b0fc5b3f83a1	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2026-12-23
f3f120a2-cf9d-40d7-bb21-4ab62fd86d69	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2026-12-24
c708102d-bbd8-4f1b-beec-4ebe97f2286f	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2026-12-25
dc4f2845-2fee-4d15-b10d-b6ff02937a99	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2026-12-26
28f1506c-3f82-4cb5-bdd1-5330e510a1ea	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2026-12-28
152c45c8-c700-4111-b3aa-08a61ea2301c	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2026-12-29
1db087cd-ee2c-4308-bcab-0ee5388097a5	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2026-12-30
049bf837-0578-47d7-820c-85b0962b7e94	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2026-12-31
242b3d50-b5d3-4d82-a707-9e25e0951134	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2027-01-01
6d45f992-9f1e-4ab1-9256-a2f20f141421	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2027-01-02
6bd45d7c-8ddb-4019-8521-d4d666b683ea	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2027-01-04
94269ce1-6c95-4187-af7b-5fee24d36bf7	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2027-01-05
f7b1e52c-9c78-4190-9114-7eaa853abcef	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2027-01-06
e18da41c-407e-4b27-bc8e-ef6252898572	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2027-01-07
a12139cf-a428-4cde-9b02-bbabb57e08ae	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2027-01-08
00aa90ee-417c-45c3-8dc5-dae1c6433c82	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2027-01-09
182da055-b2dd-4214-9d05-01ce0bd55148	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2027-01-11
17cd7f53-b7d2-4ad8-9c5c-c70998c13b26	22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	08:30	17:30	12:30	13:30	2027-01-12
00f6fb47-58ed-4c28-a93e-e4b35308b656	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2026-12-11
3f173ff2-3c8a-4e20-a4cb-c10634737821	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2026-12-12
8e70db80-c8b4-4c6d-b2bc-b6e35aafae06	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2026-12-14
a007addf-f0e0-4da5-8fd7-80834c5907fa	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2026-12-15
1c1c9780-e4c5-4154-84c0-7ced7d04a919	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2026-12-16
e759e7e2-7bc6-48cb-9553-81064b1cfceb	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2026-12-17
71a3c944-bbcb-4d7f-b8de-41ce88625802	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2026-12-18
f88bb3b2-0c74-4d6f-86f9-e21250c59b21	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2026-12-19
f6158b43-ff95-4f67-b964-4509863e01e2	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2026-12-21
830ccbf3-63b2-4f34-8789-e32bd6ebeeec	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2026-12-22
c3ba5fa5-15b2-4525-973a-d6524fd75f49	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2026-12-23
636d3b3f-76ce-432a-97e4-4044d0e43336	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2026-12-24
5f8ce460-d858-4481-b84d-d5792c4dc3f1	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2026-12-25
af0750f4-5fb6-429f-8bb5-4dbcdf8ecd02	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2026-12-26
db38db0c-0cea-4db2-89a2-c543e5fd8486	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2026-12-28
de20647f-b53f-4636-b363-dd3a6668aeed	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2026-12-29
fb944b4e-05c3-4a1d-91d5-81f7f9d5e4de	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2026-12-30
837a733e-96b7-46ea-a34a-919092c66d4f	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2026-12-31
bed3b451-f0eb-4418-a575-34ead6cef3d3	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2027-01-01
5af5e6c0-fb00-4c08-9755-7af5b8b21a39	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2027-01-02
3f8a46ca-74aa-43ad-80d4-adfbd68e90be	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2027-01-04
a7b927f2-f465-4208-bf48-7df464871f68	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2027-01-05
158c8f6b-ae78-4e96-947a-673ddb69e318	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2027-01-06
e2479b30-896e-42ad-a803-792d53bed47a	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2027-01-07
d9f6608c-d2da-4feb-aaf0-0676f42b0f4b	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2027-01-08
bbe03e20-925f-4a62-80ae-cacdcdbc0637	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2027-01-09
e42c1a12-c318-4a9b-a007-50088a0f29db	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2027-01-11
22fc3b3f-1648-454f-a45e-8a2965cd1e19	a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	09:00	18:00	13:00	14:00	2027-01-12
\.


--
-- Data for Name: service_categories; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.service_categories (id, name, color) FROM stdin;
725094c9-4d5c-4ac0-a61f-b14d21e4e70c	Первинний та повторний огляд	#1E3F35
b882ed30-57b3-40c2-a3cf-63bffd0a628a	Вакцинація та профілактика	#2F6F5E
ab4705ce-493b-498b-bf2c-9f0db89817ec	Чіпування та документи	#3B6E8C
79d23193-68af-4370-8a86-09be075b3096	Лабораторна діагностика	#6D4C94
f97ca993-2750-4b4f-b4fb-1726ad3e7d91	УЗД-діагностика	#7C5295
927212a0-b5d1-4bdb-a8c3-25e2fd346324	Рентгенодіагностика	#374E59
b2f91321-7b7f-4427-aeb9-71fef4bed13d	Кардіологія	#9E2A47
9ca9059c-892a-42a0-9f50-933d252641ca	Дерматологія та алергологія	#2E6B47
4ad8a41d-796d-470c-af79-a935fcd4633e	Стоматологія	#C87D32
88accf62-d62b-4888-9e67-ead859f1e2ee	Офтальмологія	#2B6B61
bf575381-62af-4004-b58a-b45b712ba3cf	Мʼякотканинна хірургія	#B84A39
d4df965f-592e-4db3-a924-d7d611f6423f	Ортопедія та травматологія	#8C4A27
7bd91d5f-fedb-431b-b5f5-47134f528577	Планова стерилізація	#A3485A
e9440a77-5cd8-4899-91bd-f09504bfbda9	Неврологія	#364A6E
3e6c8e89-de8c-4750-90d2-7ae7b8681069	Гастроентерологія та дієтологія	#7A5628
218e3d92-c710-4d1b-9384-bf4dddaa01aa	Нефрологія та урологія	#2A5A78
9df2646c-2833-4aed-98aa-71f5ea0b41ad	Ендокринологія	#6B3F6E
22803bac-49bc-40e9-837b-ac50593049b3	Медицина екзотичних тварин	#3D6B3F
49ac4cb7-3fd3-4b86-ab70-1cc9dfea32cf	Анестезія та стаціонар	#465866
86c7e3f2-7c9f-4f31-9e97-6a1278a259cd	Фізіотерапія та реабілітація	#53643B
\.


--
-- Data for Name: services; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.services (id, title, description, price, "durationMinutes", category_id) FROM stdin;
255b2198-72fc-4f35-b42e-f351a965d956	Первинний клінічний огляд терапевта	Збір анамнезу, фізикальний огляд, термометрія, аускультація та складання плану діагностики.	600.00	30	725094c9-4d5c-4ac0-a61f-b14d21e4e70c
81a587c9-dcb8-4849-bed6-2eefa9990ebc	Повторна консультація та корекція терапії	Оцінка динаміки одужання, інтерпретація аналізів та оновлення призначень лікаря.	450.00	15	725094c9-4d5c-4ac0-a61f-b14d21e4e70c
29c6bb9a-f97e-40b7-afeb-e0dc67c9401a	Комплексна щорічна вакцинація собаки	Передвакцинальний огляд, введення полівалентної вакцини та реєстрація у ветпаспорті.	950.00	30	b882ed30-57b3-40c2-a3cf-63bffd0a628a
7eb5e358-b545-4bdd-a2cb-769b1be061cd	Комплексна щорічна вакцинація кота	Клінічний огляд перед щепленням, вакцинація проти панлейкопенії, ринотрахеїту, каліцивірозу та сказу.	900.00	30	b882ed30-57b3-40c2-a3cf-63bffd0a628a
c5dce38e-122c-4a64-8b1e-0f18f12bee30	Електронне чіпування тварини (ISO 11784)	Імплантація стерильного транспондера з внесенням номера до міжнародної бази даних.	700.00	15	ab4705ce-493b-498b-bf2c-9f0db89817ec
347629d4-183b-4e0b-aaea-3b24343edead	Оформлення міжнародного ветпаспорта та дегельмінтизація	Огляд тварини, профілактична обробка від паразитів та заповнення офіційного паспорта.	550.00	30	ab4705ce-493b-498b-bf2c-9f0db89817ec
15e81908-bbba-4c34-b26d-4b8b6d85e2c0	Забір крові: загальний та біохімічний профіль	Венепункція, гематологічний аналіз та розширена біохімічна панель (14 показників).	1250.00	30	79d23193-68af-4370-8a86-09be075b3096
735813b2-287c-479c-a399-d82ea8634382	Комплексний аналіз сечі з мікроскопією осаду	Фізико-хімічне дослідження сечі, рефрактометрія, оцінка кристалів та співвідношення білок/креатинін.	520.00	15	79d23193-68af-4370-8a86-09be075b3096
a8bf616f-d475-4da0-839c-2d0ffeae867e	Експертне УЗД органів черевної порожнини	Розгорнуте ультразвукове обстеження печінки, жовчного міхура, селезінки, нирок, ШКТ та сечового міхура.	1150.00	45	f97ca993-2750-4b4f-b4fb-1726ad3e7d91
f7654149-e7af-471c-a63f-78e60783a45f	Репродуктивне УЗД та моніторинг вагітності	Оцінка репродуктивних органів, фолікулометрія або визначення життєздатності плодів (ЧСС).	950.00	30	f97ca993-2750-4b4f-b4fb-1726ad3e7d91
ad1a5318-5c8c-4f4e-b895-8ebb0acd01f2	Цифрова рентгенографія грудної клітки (2 проєкції)	Знімки у латеральній та дорсовентральній проєкціях із письмовим рентгенологічним висновком.	1100.00	30	927212a0-b5d1-4bdb-a8c3-25e2fd346324
4fb2b66c-b0eb-43c2-90e8-2ad01f85aa68	Рентгенографія опорно-рухового апарату та хребта	Прицільні цифрові рентгенограми кісток, суглобів або відділів хребта.	1050.00	30	927212a0-b5d1-4bdb-a8c3-25e2fd346324
1cd5d133-62a9-495b-b262-72393278fc31	Кардіологічний скринінг: ЕхоКГ + ЕКГ + тонометрія	Доплерографічне УЗД серця, запис ЕКГ у 6 відведеннях та вимірювання артеріального тиску.	1650.00	45	b2f91321-7b7f-4427-aeb9-71fef4bed13d
3c6ef217-d3f7-4b3a-87e6-d63ad1507810	Прийом дерматолога з цитологією та зішкрібом	Отоскопія, люмінесцентна діагностика, трихоскопія та мікроскопія мазків-відбитків шкіри.	1050.00	45	9ca9059c-892a-42a0-9f50-933d252641ca
b70aba70-aae5-453b-ad94-da4726f34c2e	Відеоотоскопія та санація слухових проходів	Детальний огляд барабанної перетинки, цитологія виділень та промивання зовнішнього слухового проходу.	850.00	30	9ca9059c-892a-42a0-9f50-933d252641ca
b6d5ed86-88fd-437d-9d63-9accad286f6a	Ультразвукова чистка зубів та полірування емалі	Зняття зубного каменю ультразвуковим скейлером, полірування пастою та антисептична обробка ясен.	2100.00	60	4ad8a41d-796d-470c-af79-a935fcd4633e
243d0a81-7d27-4f65-a1cb-de948ef843c4	Хірургічна екстракція уражених зубів	Атравматичне видалення зруйнованих або персистуючих молочних зубів із ушиванням лунки.	1800.00	60	4ad8a41d-796d-470c-af79-a935fcd4633e
119c9017-b8c9-4696-bc18-444b34b1e086	Комплексний офтальмологічний огляд	Біомікроскопія щілинною лампою, тест Ширмера, флюоресцеїнова проба та безконтактна тонометрія.	980.00	45	88accf62-d62b-4888-9e67-ead859f1e2ee
459c24e7-a5c3-4f99-8c65-90b20ff83e73	Хірургічна обробка ран та видалення новоутворень шкіри	Амбулаторне висічення доброякісних утворень або первинна хірургічна обробка з накладанням швів.	2600.00	60	bf575381-62af-4004-b58a-b45b712ba3cf
2f47d406-9157-4d71-9449-99530b9d5a9b	Ортопедичний огляд та діагностика кульгавості	Оцінка ходи, ортопедичні тести суглобів (тест шухляди, Ортолані) та план хірургічного чи консервативного лікування.	900.00	45	d4df965f-592e-4db3-a924-d7d611f6423f
24faf42b-d8fd-4010-b63f-270feab808bb	Іммобілізація кінцівки та накладання фіксуючої повʼязки	Стабілізація травмованої кінцівки полімерною лонгетою або модифікованою повʼязкою Роберта-Джонса.	1450.00	45	d4df965f-592e-4db3-a924-d7d611f6423f
26ac6c83-2e35-4cf7-beb6-dc4601aeee3c	Лапароскопічна оваріогістеректомія (стерилізація кішки)	Малоінвазивна планова стерилізація з косметичним внутрішньошкірним швом та післяопераційним наглядом.	3200.00	90	7bd91d5f-fedb-431b-b5f5-47134f528577
809aa6b8-098a-488e-8c3e-06add5f437b2	Планова кастрація кота або кобеля	Планове хірургічне втручання з мультимодальною аналгезією та швидким пробудженням.	2200.00	60	7bd91d5f-fedb-431b-b5f5-47134f528577
f9940e87-e2da-47d5-bff2-de17482b25a0	Консультація ветеринарного невролога	Перевірка черепно-мозкових нервів, постуральних реакцій, спінальних рефлексів та топічна діагностика.	980.00	45	e9440a77-5cd8-4899-91bd-f09504bfbda9
cf0c6683-fc23-4454-95f9-01ca944f1420	Прийом гастроентеролога та підбір клінічного раціону	Діагностика гострих і хронічних розладів ШКТ, харчової непереносимості та розрахунок лікувальної дієти.	880.00	45	3e6c8e89-de8c-4750-90d2-7ae7b8681069
2db7ec2e-b723-4d42-acdf-80c2ab1f2fe8	Консультація нефролога-уролога	Ведення пацієнтів із ХХН, сечокамʼяною хворобою, ідіопатичним циститом котів та корекція гідратації.	920.00	45	218e3d92-c710-4d1b-9384-bf4dddaa01aa
19feb005-0db1-496f-9e83-d9c22d608002	Консультація ендокринолога (діабет, щитоподібна залоза)	Інтерпретація гормональних панелей, побудова глікемічної кривої та титрування дози інсуліну/тироксину.	950.00	45	9df2646c-2833-4aed-98aa-71f5ea0b41ad
74ff113a-df18-4c9e-b22a-21b3a8463d9e	Спеціалізований огляд екзотичної тварини (гризуни, птахи, рептилії)	Огляд ратолога/орнітолога/герпетолога, корекція дзьоба чи різців та аудит умов утримання.	950.00	45	22803bac-49bc-40e9-837b-ac50593049b3
0563b208-6605-4935-b7e7-0cce814499c5	Передопераційний огляд анестезіолога та оцінка ризику ASA	Клінічна оцінка пацієнта перед загальною анестезією, підбір індивідуального протоколу наркозу та аналгезії.	750.00	30	49ac4cb7-3fd3-4b86-ab70-1cc9dfea32cf
e17bc031-ee6e-4f2b-a60d-e1c517e39a43	Індивідуальне заняття з фізіотерапії та реабілітації	Кінезіотерапія, міофасціальний масаж, балансувальні вправи та відновлення після травм чи операцій.	900.00	45	86c7e3f2-7c9f-4f31-9e97-6a1278a259cd
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sessions (id, "userId", token, device, "expiresAt", "createdAt") FROM stdin;
ca0f4092-bf71-4eb2-8510-8051b7c53497	637f314f-7057-4100-ab64-73c7b922364e	e75508d677e1614774b0108d71eb3f567608a9dad1c261062e87f8022e3f94fc	Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0 Safari/537.36	2027-06-20 14:13:18.594	2026-12-22 15:12:41.112
c03d0628-acc1-480a-907a-c2633e84c16c	4a2886c9-12a6-4855-aa7d-c7cb76e39eec	9ea680339b01adb84988b3d315fb25edd10359d1cbc76a1a1f1dc3ae14fbb8c4	Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7) AppleWebKit/605.1.15 Version/18.1 Safari/605.1.15	2027-06-20 14:13:18.594	2026-12-22 15:12:41.115
79ac373a-d548-4f7c-b5d1-c82b5f7414f3	c4cb3a71-df86-4a5a-948c-a74b436f186b	10ddf105cf49cf6b3c04f72ad69c567ddc9a46465291f5706c9de5d9074f703e	Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0	2027-06-20 14:13:18.594	2026-12-22 15:12:41.117
58092a0b-6c8c-4cd0-b733-170303bf22b4	9200ecef-bd06-40f1-8316-5c922da4636a	024cfa1e02cb5cdfe3f5b1217fd874594f342c4255579deb16d9884e1fbca68c	Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) Mobile/15E148 Safari/604.1	2027-06-20 14:13:18.594	2026-12-22 15:12:41.118
860e436e-b3a7-4638-b149-9feefaaa5e94	bd075ac4-2185-4939-ab5f-d1b65749e678	3474106b1289786de313be089b9f9f9f7731231d8681ce3c9daeaefb65f82902	Mozilla/5.0 (Linux; Android 15; Pixel 8) Chrome/131.0.0.0 Mobile Safari/537.36	2027-06-20 14:13:18.594	2026-12-22 15:12:41.12
c45c50b6-a84c-406a-bf86-9a42653db8ce	8abe4f2f-2676-43bb-8753-e16deb4bebd4	fed84d4b1d7586649dcdb96008324571516a8426a8f6445e922c10e8d405dc39	Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148	2027-06-20 14:13:18.594	2026-12-22 15:12:41.121
4c1b7a68-fa08-44f3-a39c-6405de70cf5b	99b81427-7278-4d8f-a3f4-45b9cf773e8f	569e00436537a278fc0a03fe4e2d92e145e3f128aa282f5c8748bb962ec26ab6	Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0 Safari/537.36	2027-06-20 14:13:18.594	2026-12-22 15:12:41.123
7878a0c1-af66-41a7-b4bf-a30cbcd31c75	b68037ae-a2d7-4d63-8896-2fb033ee2f71	abc8364c77d9cfc8697e4b0740a43871c51df9c1df01b95d51936437766527da	Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7) AppleWebKit/605.1.15 Version/18.1 Safari/605.1.15	2027-06-20 14:13:18.594	2026-12-22 15:12:41.124
5c7272c9-9e35-466c-9fb4-750975f0a6f4	ea7de4dd-aa42-4b40-b9e0-9778d65f2104	ea9fa82bfb6bfb5cc4b3a2e19dae76caa138c287e8033e87e75b0985e22a8cfa	Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0	2027-06-20 14:13:18.594	2026-12-22 15:12:41.126
3757cd3d-7719-4c3c-a197-397206373d80	ec2a0654-4d84-4bc9-9376-1cfdccf745ee	421a48b5aa523e91ab6fc0d309a1971961c74e770cfdf39e9029075a8e6f35ba	Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) Mobile/15E148 Safari/604.1	2027-06-20 14:13:18.594	2026-12-22 15:12:41.127
8a1aa875-2a2c-4c11-846c-9c61928b70e0	ccba9926-a466-46e5-b4cb-e2b094464c36	e8fef457546c93eb725db8a5da5b41c8987e7c8ac45d58099dcf4842aa310d51	Mozilla/5.0 (Linux; Android 15; Pixel 8) Chrome/131.0.0.0 Mobile Safari/537.36	2027-06-20 14:13:18.594	2026-12-22 15:12:41.129
ee65608d-6f20-4013-bf1f-dc75933ce30f	f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	32111e709e9df66d234b40d4ce90a1f8437b882343990e35841290bbf79311d7	Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148	2027-06-20 14:13:18.594	2026-12-22 15:12:41.134
24bb6bdc-92d0-4e4d-9ce9-a71d783494d5	36f9893d-f632-428e-bb4c-9206b57a4093	f0fd2e5991728848b30e7bc850941cbf80398bd5629f5ac866a8d28f645b6d29	Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0 Safari/537.36	2027-06-20 14:13:18.594	2026-12-22 15:12:41.138
8b14c5ca-aa64-4505-9c19-8bfedd144568	4630aa5d-6f63-466a-bc32-4e7157fd8186	ca844f49f86a5137a6a5c8ba57192ef80989eeaa4f1f9e0ed6ec7789a07fc3d9	Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7) AppleWebKit/605.1.15 Version/18.1 Safari/605.1.15	2027-06-20 14:13:18.594	2026-12-22 15:12:41.14
cfe1612e-82e4-4c49-ba1c-f956406bd8a0	96956d27-8fcb-4714-a352-9b3cc74f09a7	c2cc26b1fe56095f8f5c2ccd01446ea18f14d22864355f5444ea0c2aa60f2cd1	Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0	2027-06-20 14:13:18.594	2026-12-22 15:12:41.156
27da45cd-f074-4b74-a92a-cbc35948d8cd	d6f5342e-dff4-49a2-b357-12bb26f8adaa	57f76e1d25d266afb860feba5270b3d5a756d9ce3ec78109b5744dcfa5d883fe	Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) Mobile/15E148 Safari/604.1	2027-06-20 14:13:18.594	2026-12-22 15:12:41.171
b2a3f05b-7ce7-4a09-bf44-85ef04f23948	902fbed2-8136-4cda-beef-e1d08d12f058	861b21211921c9983bba5274c3f1a6b45a096f140c2059846308af20e3a1930c	Mozilla/5.0 (Linux; Android 15; Pixel 8) Chrome/131.0.0.0 Mobile Safari/537.36	2027-06-20 14:13:18.594	2026-12-22 15:12:41.182
34a4bdf6-a1da-4755-b013-e0e91e83575d	325ce34e-d02d-448c-bc21-702ed926a00c	2b541b63e5e6972bfd010ca1bf118673149c9d0e4099173e737b84091c1d20fc	Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148	2027-06-20 14:13:18.594	2026-12-22 15:12:41.185
6137d5fd-3531-47a6-9063-88eed7d6024c	9089abd2-f89d-447d-8d8f-3864417133a4	eb208bf41d04cf0c394237ea50f53174358dff7abc6a2e7493dcd414a8cebd62	Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0 Safari/537.36	2027-06-20 14:13:18.594	2026-12-22 15:12:41.186
352dbbec-fd2f-4421-92f1-ebd409aa7d9e	4d3b557e-3755-4ff1-8727-509fedf5f7d7	acd4e8972d8b44368543b76ef2762419b7d60bca87bd4bf40caa7206067830f5	Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7) AppleWebKit/605.1.15 Version/18.1 Safari/605.1.15	2027-06-20 14:13:18.594	2026-12-22 15:12:41.188
96b96c41-6ac8-402d-81a8-95a14d45505a	07b3746c-f3ff-4c65-a646-673a8dcf6f53	5d9a2094fab22b23e06ac7bb1fece8542102b26a4c3187debace38c07271a5fb	Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0	2027-06-20 14:13:18.594	2026-12-22 15:12:41.189
3ce755fe-e167-4909-9287-91817bf6b44a	e4b86348-cafd-4f60-8a0f-b427fa897086	ce81f127bf4dc47b53a8ee63d95da691694b3f71741aa1329a4469448e32f00b	Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) Mobile/15E148 Safari/604.1	2027-06-20 14:13:18.594	2026-12-22 15:12:41.191
133d7b9a-6e3d-43fc-93b2-dff31af0ab44	a827d328-c8d0-49bc-b552-c63ab23257f7	43eb34d14fa5e561aee78711377527659daca9dd489d8e9a7348cedf09907318	Mozilla/5.0 (Linux; Android 15; Pixel 8) Chrome/131.0.0.0 Mobile Safari/537.36	2027-06-20 14:13:18.594	2026-12-22 15:12:41.192
7bcca8bf-109e-43b0-88a0-8a8257796c3e	8f9f219f-4874-4750-814e-df0538b8220e	93cd746e12a4ac11fb1a7a2d4418d692e96ce5ffb650ce1a5ec518b1a8753b2c	Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148	2027-06-20 14:13:18.594	2026-12-22 15:12:41.194
\.


--
-- Data for Name: tags; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.tags (id, name, color) FROM stdin;
b60f060d-23e1-4508-92ab-f634abf7c048	Терапія	#1E3F35
f4f8aa5e-6034-4595-a962-248f945a985a	Хірургія	#C0392B
794e4d2f-7dbe-43f2-be19-531c6416c5cc	Дерматологія	#16A085
abe13eca-e4b6-4797-b17c-dee7c6842708	Кардіологія	#D81B60
5b4276f6-5aca-487d-9852-9ef5a6479652	Стоматологія	#D97706
a75eddc6-b02a-43c3-b6b2-569be86e36d6	УЗД-діагностика	#7C3AED
a6988e8b-f782-495d-b308-028c5a94428a	Офтальмологія	#0284C7
4300e002-b01f-4974-8f1a-f14727696e1f	Ортопедія	#B45309
93df25b3-cfef-43e6-b34a-43ba407a7ad2	Неврологія	#4338CA
229ad19a-1ad6-4457-84cd-e5fb81b02de9	Онкологія	#991B1B
aff8ec81-fd59-49aa-a5c8-98f1130fe1a0	Анестезіологія	#475569
313c2e32-f2a0-4538-95f3-b7b21b2db989	Ендокринологія	#9333EA
065fbb07-fa91-4107-9b96-d75416c637be	Гастроентерологія	#CA8A04
ff2ce139-2448-4401-b749-09580fa8fbc6	Нефрологія	#0369A1
8718c35c-817a-4480-9a10-88b571f921c6	Ратологія	#15803D
0f58649a-3a27-49a5-9b87-acf5cbd55276	Орнітологія	#0D9488
2218cf01-8705-49c0-9572-c0035a73f33b	Герпетологія	#2F6F5E
4cb28500-005c-4c7f-b1af-4fcb4801987a	Вакцинація	#2563EB
52dcd416-af01-4edc-8273-3b9d96958f2d	Реабілітація	#65A30D
bf36dfdc-7902-4dca-a0f3-3f391afdfea3	Рентгенодіагностика	#334155
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, "firstName", "lastName", email, "passwordHash", phone, gender, "birthDate", role, "createdAt", "updatedAt") FROM stdin;
637f314f-7057-4100-ab64-73c7b922364e	Назарій	Ковальчук	admin@vetcare.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380671000001	MALE	1990-05-18 00:00:00	ADMIN	2026-12-22 15:12:40	2026-12-22 15:13:17.793
4a2886c9-12a6-4855-aa7d-c7cb76e39eec	Марина	Лисенко	dispatcher@vetcare.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380671000002	FEMALE	1993-09-11 00:00:00	ADMIN	2026-12-22 15:12:40.004	2026-12-22 15:13:17.797
c4cb3a71-df86-4a5a-948c-a74b436f186b	Олена	Коваленко	olena.kovalenko@vetcare.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380672010001	FEMALE	1988-04-15 00:00:00	VET	2026-12-22 15:12:40.09	2026-12-22 15:13:17.889
9200ecef-bd06-40f1-8316-5c922da4636a	Андрій	Шевченко	andrii.shevchenko@vetcare.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380672010002	MALE	1985-09-22 00:00:00	VET	2026-12-22 15:12:40.12	2026-12-22 15:13:17.917
bd075ac4-2185-4939-ab5f-d1b65749e678	Ірина	Бондаренко	iryna.bondarenko@vetcare.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380672010003	FEMALE	1992-11-08 00:00:00	VET	2026-12-22 15:12:40.145	2026-12-22 15:13:17.943
8abe4f2f-2676-43bb-8753-e16deb4bebd4	Дмитро	Ткаченко	dmytro.tkachenko@vetcare.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380672010004	MALE	1987-07-19 00:00:00	VET	2026-12-22 15:12:40.181	2026-12-22 15:13:17.969
99b81427-7278-4d8f-a3f4-45b9cf773e8f	Наталія	Кравченко	nataliia.kravchenko@vetcare.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380672010005	FEMALE	1990-01-27 00:00:00	VET	2026-12-22 15:12:40.207	2026-12-22 15:13:17.993
b68037ae-a2d7-4d63-8896-2fb033ee2f71	Максим	Олійник	maksym.oliinyk@vetcare.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380672010006	MALE	1986-03-04 00:00:00	VET	2026-12-22 15:12:40.235	2026-12-22 15:13:18.016
ea7de4dd-aa42-4b40-b9e0-9778d65f2104	Софія	Мельник	sofiia.melnyk@vetcare.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380672010007	FEMALE	1994-06-14 00:00:00	VET	2026-12-22 15:12:40.262	2026-12-22 15:13:18.043
ec2a0654-4d84-4bc9-9376-1cfdccf745ee	Тарас	Савченко	taras.savchenko@vetcare.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380672010008	MALE	1989-12-03 00:00:00	VET	2026-12-22 15:12:40.288	2026-12-22 15:13:18.068
ccba9926-a466-46e5-b4cb-e2b094464c36	Катерина	Бойко	kateryna.boyko@vetcare.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380672010009	FEMALE	1993-08-25 00:00:00	VET	2026-12-22 15:12:40.313	2026-12-22 15:13:18.091
f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	Олександр	Мороз	oleksandr.moroz@vetcare.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380672010010	MALE	1988-10-30 00:00:00	VET	2026-12-22 15:12:40.339	2026-12-22 15:13:18.115
40560969-7271-4ae5-b526-6e8c6ebb2e35	Тетяна	Рудик	tetiana.rudyk@vetcare.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380672010011	FEMALE	1993-02-17 00:00:00	VET	2026-12-22 15:12:40.364	2026-12-22 15:13:18.14
57a74971-80e4-42d0-a66d-70872b013155	Богдан	Литвин	bohdan.lytvyn@vetcare.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380672010012	MALE	1990-05-09 00:00:00	VET	2026-12-22 15:12:40.388	2026-12-22 15:13:18.166
f77f0971-4488-459e-8c0c-b9631e47fab6	Юлія	Павленко	yuliia.pavlenko@vetcare.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380672010013	FEMALE	1991-09-07 00:00:00	VET	2026-12-22 15:12:40.412	2026-12-22 15:13:18.189
11a1d7c4-29b3-45c7-8d27-86b0deec24f6	Роман	Гриценко	roman.hrytsenko@vetcare.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380672010014	MALE	1986-11-28 00:00:00	VET	2026-12-22 15:12:40.436	2026-12-22 15:13:18.212
68912f25-bfed-41f4-824f-79b83d6d9577	Анастасія	Захарчук	anastasiia.zakharchuk@vetcare.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380672010015	FEMALE	1995-03-19 00:00:00	VET	2026-12-22 15:12:40.462	2026-12-22 15:13:18.238
7263af6b-8020-4734-b992-8116c4bfa45a	Віктор	Поліщук	viktor.polishchuk@vetcare.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380672010016	MALE	1989-06-21 00:00:00	VET	2026-12-22 15:12:40.489	2026-12-22 15:13:18.266
8156db97-7ff6-4caa-a558-b62ae7e80034	Оксана	Симоненко	oksana.symonenko@vetcare.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380672010017	FEMALE	1991-04-02 00:00:00	VET	2026-12-22 15:12:40.514	2026-12-22 15:13:18.291
7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	Артем	Кузьменко	artem.kuzmenko@vetcare.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380672010018	MALE	1994-10-12 00:00:00	VET	2026-12-22 15:12:40.538	2026-12-22 15:13:18.314
22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	Дарʼя	Гончар	daria.honchar@vetcare.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380672010019	FEMALE	1996-01-09 00:00:00	VET	2026-12-22 15:12:40.563	2026-12-22 15:13:18.337
a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	Сергій	Білоус	serhii.bilous@vetcare.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380672010020	MALE	1992-07-23 00:00:00	VET	2026-12-22 15:12:40.598	2026-12-22 15:13:18.363
36f9893d-f632-428e-bb4c-9206b57a4093	Олеся	Гнатюк	client@vetcare.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010001	FEMALE	1994-03-12 00:00:00	CLIENT	2026-12-22 15:12:40.643	2026-12-22 15:13:18.387
4630aa5d-6f63-466a-bc32-4e7157fd8186	Василь	Чумак	vasyl.chumak@example.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010002	MALE	1988-07-24 00:00:00	CLIENT	2026-12-22 15:12:40.644	2026-12-22 15:13:18.388
96956d27-8fcb-4714-a352-9b3cc74f09a7	Марина	Коваль	maryna.koval@example.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010003	FEMALE	1996-11-05 00:00:00	CLIENT	2026-12-22 15:12:40.644	2026-12-22 15:13:18.389
d6f5342e-dff4-49a2-b357-12bb26f8adaa	Ігор	Петренко	ihor.petrenko@example.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010004	MALE	1984-02-19 00:00:00	CLIENT	2026-12-22 15:12:40.645	2026-12-22 15:13:18.39
902fbed2-8136-4cda-beef-e1d08d12f058	Аліна	Мазур	alina.mazur@example.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010005	FEMALE	1998-06-30 00:00:00	CLIENT	2026-12-22 15:12:40.646	2026-12-22 15:13:18.39
325ce34e-d02d-448c-bc21-702ed926a00c	Денис	Клименко	denys.klymenko@example.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010006	MALE	1991-09-14 00:00:00	CLIENT	2026-12-22 15:12:40.647	2026-12-22 15:13:18.391
9089abd2-f89d-447d-8d8f-3864417133a4	Світлана	Романюк	svitlana.romaniuk@example.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010007	FEMALE	1987-12-08 00:00:00	CLIENT	2026-12-22 15:12:40.648	2026-12-22 15:13:18.392
4d3b557e-3755-4ff1-8727-509fedf5f7d7	Юрій	Левченко	yurii.levchenko@example.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010008	MALE	1982-04-21 00:00:00	CLIENT	2026-12-22 15:12:40.649	2026-12-22 15:13:18.393
07b3746c-f3ff-4c65-a646-673a8dcf6f53	Христина	Данилко	khrystyna.danylko@example.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010009	FEMALE	1995-08-17 00:00:00	CLIENT	2026-12-22 15:12:40.65	2026-12-22 15:13:18.393
e4b86348-cafd-4f60-8a0f-b427fa897086	Павло	Семенюк	pavlo.semeniuk@example.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010010	MALE	1990-01-03 00:00:00	CLIENT	2026-12-22 15:12:40.651	2026-12-22 15:13:18.394
a827d328-c8d0-49bc-b552-c63ab23257f7	Віра	Панченко	vira.panchenko@example.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010011	FEMALE	1989-05-26 00:00:00	CLIENT	2026-12-22 15:12:40.652	2026-12-22 15:13:18.395
8f9f219f-4874-4750-814e-df0538b8220e	Остап	Гаврилюк	ostap.havryliuk@example.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010012	MALE	1993-10-11 00:00:00	CLIENT	2026-12-22 15:12:40.653	2026-12-22 15:13:18.396
f8e070e2-2fa6-4efd-b370-8852258e5cdc	Лідія	Марчук	lidiia.marchuk@example.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010013	FEMALE	1986-07-02 00:00:00	CLIENT	2026-12-22 15:12:40.654	2026-12-22 15:13:18.397
a3368bbe-9de5-4c58-b659-794fb82b78e7	Микола	Костенко	mykola.kostenko@example.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010014	MALE	1980-11-29 00:00:00	CLIENT	2026-12-22 15:12:40.655	2026-12-22 15:13:18.397
6a42be05-5d97-4d42-a6f2-9cf7073a7918	Іванна	Степанюк	ivanna.stepaniuk@example.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010015	FEMALE	1997-02-09 00:00:00	CLIENT	2026-12-22 15:12:40.656	2026-12-22 15:13:18.398
eb7eb996-701e-49e0-bb74-af50b1a2ef0e	Віталій	Дорошенко	vitalii.doroshenko@example.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010016	MALE	1992-06-15 00:00:00	CLIENT	2026-12-22 15:12:40.657	2026-12-22 15:13:18.399
b5e147be-60b9-412d-8f13-2bacd6d602e6	Леся	Тимошенко	lesya.tymoshenko@example.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010017	FEMALE	1991-12-22 00:00:00	CLIENT	2026-12-22 15:12:40.658	2026-12-22 15:13:18.4
deed3b7b-120e-4b66-ab8b-6e09e21d976d	Назар	Яковенко	nazar.yakovenko@example.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010018	MALE	1995-04-07 00:00:00	CLIENT	2026-12-22 15:12:40.659	2026-12-22 15:13:18.401
1f79d8a5-3687-4439-b32f-c1bcee72e479	Ольга	Бабій	olha.babii@example.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010019	FEMALE	1985-09-18 00:00:00	CLIENT	2026-12-22 15:12:40.66	2026-12-22 15:13:18.402
af5d8163-37b7-44cb-ab31-e9af2860cec0	Руслан	Федоренко	ruslan.fedorenko@example.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010020	MALE	1989-03-28 00:00:00	CLIENT	2026-12-22 15:12:40.66	2026-12-22 15:13:18.402
9d3eb32f-9e39-4ae2-9982-8b3b75f664ff	Діана	Ворона	diana.vorona@example.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010021	FEMALE	1999-01-16 00:00:00	CLIENT	2026-12-22 15:12:40.661	2026-12-22 15:13:18.403
82de1561-ef2a-4b7c-aeaf-13afb32f5c64	Владислав	Червоний	vladyslav.chervonyi@example.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010022	MALE	1994-08-04 00:00:00	CLIENT	2026-12-22 15:12:40.662	2026-12-22 15:13:18.404
8d179dfe-269e-448f-8fda-1e2d291b5ea6	Зоряна	Кушнір	zoriana.kushnir@example.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010023	FEMALE	1990-10-25 00:00:00	CLIENT	2026-12-22 15:12:40.664	2026-12-22 15:13:18.405
d8fa94b7-d388-43b3-8b1d-fa35400bee17	Євген	Голуб	evhen.holub@example.ua	$argon2id$v=19$m=65536,p=4,t=3$1OPh9UUkngqoqw7I4oianQ$A6fNy2e4yB1c9FS1WJDqVozDCdl94vndXTTHKT80rXk	+380673010024	MALE	1987-05-13 00:00:00	CLIENT	2026-12-22 15:12:40.664	2026-12-22 15:13:18.406
\.


--
-- Data for Name: vet_services; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.vet_services ("vetId", "serviceId") FROM stdin;
c4cb3a71-df86-4a5a-948c-a74b436f186b	255b2198-72fc-4f35-b42e-f351a965d956
c4cb3a71-df86-4a5a-948c-a74b436f186b	81a587c9-dcb8-4849-bed6-2eefa9990ebc
c4cb3a71-df86-4a5a-948c-a74b436f186b	3c6ef217-d3f7-4b3a-87e6-d63ad1507810
c4cb3a71-df86-4a5a-948c-a74b436f186b	15e81908-bbba-4c34-b26d-4b8b6d85e2c0
c4cb3a71-df86-4a5a-948c-a74b436f186b	7eb5e358-b545-4bdd-a2cb-769b1be061cd
9200ecef-bd06-40f1-8316-5c922da4636a	459c24e7-a5c3-4f99-8c65-90b20ff83e73
9200ecef-bd06-40f1-8316-5c922da4636a	26ac6c83-2e35-4cf7-beb6-dc4601aeee3c
9200ecef-bd06-40f1-8316-5c922da4636a	809aa6b8-098a-488e-8c3e-06add5f437b2
9200ecef-bd06-40f1-8316-5c922da4636a	255b2198-72fc-4f35-b42e-f351a965d956
9200ecef-bd06-40f1-8316-5c922da4636a	81a587c9-dcb8-4849-bed6-2eefa9990ebc
bd075ac4-2185-4939-ab5f-d1b65749e678	b6d5ed86-88fd-437d-9d63-9accad286f6a
bd075ac4-2185-4939-ab5f-d1b65749e678	243d0a81-7d27-4f65-a1cb-de948ef843c4
bd075ac4-2185-4939-ab5f-d1b65749e678	255b2198-72fc-4f35-b42e-f351a965d956
bd075ac4-2185-4939-ab5f-d1b65749e678	81a587c9-dcb8-4849-bed6-2eefa9990ebc
8abe4f2f-2676-43bb-8753-e16deb4bebd4	1cd5d133-62a9-495b-b262-72393278fc31
8abe4f2f-2676-43bb-8753-e16deb4bebd4	0563b208-6605-4935-b7e7-0cce814499c5
8abe4f2f-2676-43bb-8753-e16deb4bebd4	255b2198-72fc-4f35-b42e-f351a965d956
8abe4f2f-2676-43bb-8753-e16deb4bebd4	81a587c9-dcb8-4849-bed6-2eefa9990ebc
99b81427-7278-4d8f-a3f4-45b9cf773e8f	a8bf616f-d475-4da0-839c-2d0ffeae867e
99b81427-7278-4d8f-a3f4-45b9cf773e8f	f7654149-e7af-471c-a63f-78e60783a45f
99b81427-7278-4d8f-a3f4-45b9cf773e8f	81a587c9-dcb8-4849-bed6-2eefa9990ebc
99b81427-7278-4d8f-a3f4-45b9cf773e8f	15e81908-bbba-4c34-b26d-4b8b6d85e2c0
b68037ae-a2d7-4d63-8896-2fb033ee2f71	2f47d406-9157-4d71-9449-99530b9d5a9b
b68037ae-a2d7-4d63-8896-2fb033ee2f71	24faf42b-d8fd-4010-b63f-270feab808bb
b68037ae-a2d7-4d63-8896-2fb033ee2f71	4fb2b66c-b0eb-43c2-90e8-2ad01f85aa68
b68037ae-a2d7-4d63-8896-2fb033ee2f71	459c24e7-a5c3-4f99-8c65-90b20ff83e73
ea7de4dd-aa42-4b40-b9e0-9778d65f2104	119c9017-b8c9-4696-bc18-444b34b1e086
ea7de4dd-aa42-4b40-b9e0-9778d65f2104	81a587c9-dcb8-4849-bed6-2eefa9990ebc
ea7de4dd-aa42-4b40-b9e0-9778d65f2104	459c24e7-a5c3-4f99-8c65-90b20ff83e73
ec2a0654-4d84-4bc9-9376-1cfdccf745ee	f9940e87-e2da-47d5-bff2-de17482b25a0
ec2a0654-4d84-4bc9-9376-1cfdccf745ee	4fb2b66c-b0eb-43c2-90e8-2ad01f85aa68
ec2a0654-4d84-4bc9-9376-1cfdccf745ee	81a587c9-dcb8-4849-bed6-2eefa9990ebc
ec2a0654-4d84-4bc9-9376-1cfdccf745ee	e17bc031-ee6e-4f2b-a60d-e1c517e39a43
ccba9926-a466-46e5-b4cb-e2b094464c36	3c6ef217-d3f7-4b3a-87e6-d63ad1507810
ccba9926-a466-46e5-b4cb-e2b094464c36	b70aba70-aae5-453b-ad94-da4726f34c2e
ccba9926-a466-46e5-b4cb-e2b094464c36	255b2198-72fc-4f35-b42e-f351a965d956
ccba9926-a466-46e5-b4cb-e2b094464c36	81a587c9-dcb8-4849-bed6-2eefa9990ebc
f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	0563b208-6605-4935-b7e7-0cce814499c5
f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	15e81908-bbba-4c34-b26d-4b8b6d85e2c0
f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	255b2198-72fc-4f35-b42e-f351a965d956
f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	ad1a5318-5c8c-4f4e-b895-8ebb0acd01f2
40560969-7271-4ae5-b526-6e8c6ebb2e35	cf0c6683-fc23-4454-95f9-01ca944f1420
40560969-7271-4ae5-b526-6e8c6ebb2e35	a8bf616f-d475-4da0-839c-2d0ffeae867e
40560969-7271-4ae5-b526-6e8c6ebb2e35	255b2198-72fc-4f35-b42e-f351a965d956
40560969-7271-4ae5-b526-6e8c6ebb2e35	81a587c9-dcb8-4849-bed6-2eefa9990ebc
40560969-7271-4ae5-b526-6e8c6ebb2e35	15e81908-bbba-4c34-b26d-4b8b6d85e2c0
57a74971-80e4-42d0-a66d-70872b013155	2db7ec2e-b723-4d42-acdf-80c2ab1f2fe8
57a74971-80e4-42d0-a66d-70872b013155	735813b2-287c-479c-a399-d82ea8634382
57a74971-80e4-42d0-a66d-70872b013155	a8bf616f-d475-4da0-839c-2d0ffeae867e
57a74971-80e4-42d0-a66d-70872b013155	81a587c9-dcb8-4849-bed6-2eefa9990ebc
57a74971-80e4-42d0-a66d-70872b013155	15e81908-bbba-4c34-b26d-4b8b6d85e2c0
f77f0971-4488-459e-8c0c-b9631e47fab6	19feb005-0db1-496f-9e83-d9c22d608002
f77f0971-4488-459e-8c0c-b9631e47fab6	15e81908-bbba-4c34-b26d-4b8b6d85e2c0
f77f0971-4488-459e-8c0c-b9631e47fab6	255b2198-72fc-4f35-b42e-f351a965d956
f77f0971-4488-459e-8c0c-b9631e47fab6	81a587c9-dcb8-4849-bed6-2eefa9990ebc
11a1d7c4-29b3-45c7-8d27-86b0deec24f6	459c24e7-a5c3-4f99-8c65-90b20ff83e73
11a1d7c4-29b3-45c7-8d27-86b0deec24f6	ad1a5318-5c8c-4f4e-b895-8ebb0acd01f2
11a1d7c4-29b3-45c7-8d27-86b0deec24f6	15e81908-bbba-4c34-b26d-4b8b6d85e2c0
11a1d7c4-29b3-45c7-8d27-86b0deec24f6	255b2198-72fc-4f35-b42e-f351a965d956
11a1d7c4-29b3-45c7-8d27-86b0deec24f6	81a587c9-dcb8-4849-bed6-2eefa9990ebc
68912f25-bfed-41f4-824f-79b83d6d9577	74ff113a-df18-4c9e-b22a-21b3a8463d9e
68912f25-bfed-41f4-824f-79b83d6d9577	4fb2b66c-b0eb-43c2-90e8-2ad01f85aa68
68912f25-bfed-41f4-824f-79b83d6d9577	81a587c9-dcb8-4849-bed6-2eefa9990ebc
68912f25-bfed-41f4-824f-79b83d6d9577	29c6bb9a-f97e-40b7-afeb-e0dc67c9401a
7263af6b-8020-4734-b992-8116c4bfa45a	74ff113a-df18-4c9e-b22a-21b3a8463d9e
7263af6b-8020-4734-b992-8116c4bfa45a	ad1a5318-5c8c-4f4e-b895-8ebb0acd01f2
7263af6b-8020-4734-b992-8116c4bfa45a	81a587c9-dcb8-4849-bed6-2eefa9990ebc
7263af6b-8020-4734-b992-8116c4bfa45a	15e81908-bbba-4c34-b26d-4b8b6d85e2c0
8156db97-7ff6-4caa-a558-b62ae7e80034	f7654149-e7af-471c-a63f-78e60783a45f
8156db97-7ff6-4caa-a558-b62ae7e80034	26ac6c83-2e35-4cf7-beb6-dc4601aeee3c
8156db97-7ff6-4caa-a558-b62ae7e80034	809aa6b8-098a-488e-8c3e-06add5f437b2
8156db97-7ff6-4caa-a558-b62ae7e80034	255b2198-72fc-4f35-b42e-f351a965d956
8156db97-7ff6-4caa-a558-b62ae7e80034	81a587c9-dcb8-4849-bed6-2eefa9990ebc
7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	ad1a5318-5c8c-4f4e-b895-8ebb0acd01f2
7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	4fb2b66c-b0eb-43c2-90e8-2ad01f85aa68
7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	a8bf616f-d475-4da0-839c-2d0ffeae867e
7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	81a587c9-dcb8-4849-bed6-2eefa9990ebc
22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	29c6bb9a-f97e-40b7-afeb-e0dc67c9401a
22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	7eb5e358-b545-4bdd-a2cb-769b1be061cd
22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	c5dce38e-122c-4a64-8b1e-0f18f12bee30
22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	347629d4-183b-4e0b-aaea-3b24343edead
22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	255b2198-72fc-4f35-b42e-f351a965d956
a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	e17bc031-ee6e-4f2b-a60d-e1c517e39a43
a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	2f47d406-9157-4d71-9449-99530b9d5a9b
a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	81a587c9-dcb8-4849-bed6-2eefa9990ebc
\.


--
-- Data for Name: vet_tags; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.vet_tags ("vetId", "tagId") FROM stdin;
c4cb3a71-df86-4a5a-948c-a74b436f186b	b60f060d-23e1-4508-92ab-f634abf7c048
c4cb3a71-df86-4a5a-948c-a74b436f186b	794e4d2f-7dbe-43f2-be19-531c6416c5cc
c4cb3a71-df86-4a5a-948c-a74b436f186b	4cb28500-005c-4c7f-b1af-4fcb4801987a
9200ecef-bd06-40f1-8316-5c922da4636a	f4f8aa5e-6034-4595-a962-248f945a985a
9200ecef-bd06-40f1-8316-5c922da4636a	aff8ec81-fd59-49aa-a5c8-98f1130fe1a0
9200ecef-bd06-40f1-8316-5c922da4636a	229ad19a-1ad6-4457-84cd-e5fb81b02de9
bd075ac4-2185-4939-ab5f-d1b65749e678	5b4276f6-5aca-487d-9852-9ef5a6479652
bd075ac4-2185-4939-ab5f-d1b65749e678	b60f060d-23e1-4508-92ab-f634abf7c048
bd075ac4-2185-4939-ab5f-d1b65749e678	bf36dfdc-7902-4dca-a0f3-3f391afdfea3
8abe4f2f-2676-43bb-8753-e16deb4bebd4	abe13eca-e4b6-4797-b17c-dee7c6842708
8abe4f2f-2676-43bb-8753-e16deb4bebd4	a75eddc6-b02a-43c3-b6b2-569be86e36d6
8abe4f2f-2676-43bb-8753-e16deb4bebd4	b60f060d-23e1-4508-92ab-f634abf7c048
99b81427-7278-4d8f-a3f4-45b9cf773e8f	a75eddc6-b02a-43c3-b6b2-569be86e36d6
99b81427-7278-4d8f-a3f4-45b9cf773e8f	065fbb07-fa91-4107-9b96-d75416c637be
99b81427-7278-4d8f-a3f4-45b9cf773e8f	ff2ce139-2448-4401-b749-09580fa8fbc6
b68037ae-a2d7-4d63-8896-2fb033ee2f71	4300e002-b01f-4974-8f1a-f14727696e1f
b68037ae-a2d7-4d63-8896-2fb033ee2f71	f4f8aa5e-6034-4595-a962-248f945a985a
b68037ae-a2d7-4d63-8896-2fb033ee2f71	bf36dfdc-7902-4dca-a0f3-3f391afdfea3
ea7de4dd-aa42-4b40-b9e0-9778d65f2104	a6988e8b-f782-495d-b308-028c5a94428a
ea7de4dd-aa42-4b40-b9e0-9778d65f2104	f4f8aa5e-6034-4595-a962-248f945a985a
ec2a0654-4d84-4bc9-9376-1cfdccf745ee	93df25b3-cfef-43e6-b34a-43ba407a7ad2
ec2a0654-4d84-4bc9-9376-1cfdccf745ee	bf36dfdc-7902-4dca-a0f3-3f391afdfea3
ec2a0654-4d84-4bc9-9376-1cfdccf745ee	52dcd416-af01-4edc-8273-3b9d96958f2d
ccba9926-a466-46e5-b4cb-e2b094464c36	794e4d2f-7dbe-43f2-be19-531c6416c5cc
ccba9926-a466-46e5-b4cb-e2b094464c36	b60f060d-23e1-4508-92ab-f634abf7c048
f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	aff8ec81-fd59-49aa-a5c8-98f1130fe1a0
f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	abe13eca-e4b6-4797-b17c-dee7c6842708
f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	b60f060d-23e1-4508-92ab-f634abf7c048
40560969-7271-4ae5-b526-6e8c6ebb2e35	065fbb07-fa91-4107-9b96-d75416c637be
40560969-7271-4ae5-b526-6e8c6ebb2e35	b60f060d-23e1-4508-92ab-f634abf7c048
40560969-7271-4ae5-b526-6e8c6ebb2e35	a75eddc6-b02a-43c3-b6b2-569be86e36d6
57a74971-80e4-42d0-a66d-70872b013155	ff2ce139-2448-4401-b749-09580fa8fbc6
57a74971-80e4-42d0-a66d-70872b013155	b60f060d-23e1-4508-92ab-f634abf7c048
57a74971-80e4-42d0-a66d-70872b013155	a75eddc6-b02a-43c3-b6b2-569be86e36d6
f77f0971-4488-459e-8c0c-b9631e47fab6	313c2e32-f2a0-4538-95f3-b7b21b2db989
f77f0971-4488-459e-8c0c-b9631e47fab6	b60f060d-23e1-4508-92ab-f634abf7c048
11a1d7c4-29b3-45c7-8d27-86b0deec24f6	229ad19a-1ad6-4457-84cd-e5fb81b02de9
11a1d7c4-29b3-45c7-8d27-86b0deec24f6	f4f8aa5e-6034-4595-a962-248f945a985a
11a1d7c4-29b3-45c7-8d27-86b0deec24f6	bf36dfdc-7902-4dca-a0f3-3f391afdfea3
68912f25-bfed-41f4-824f-79b83d6d9577	8718c35c-817a-4480-9a10-88b571f921c6
68912f25-bfed-41f4-824f-79b83d6d9577	5b4276f6-5aca-487d-9852-9ef5a6479652
68912f25-bfed-41f4-824f-79b83d6d9577	b60f060d-23e1-4508-92ab-f634abf7c048
7263af6b-8020-4734-b992-8116c4bfa45a	0f58649a-3a27-49a5-9b87-acf5cbd55276
7263af6b-8020-4734-b992-8116c4bfa45a	2218cf01-8705-49c0-9572-c0035a73f33b
7263af6b-8020-4734-b992-8116c4bfa45a	bf36dfdc-7902-4dca-a0f3-3f391afdfea3
8156db97-7ff6-4caa-a558-b62ae7e80034	a75eddc6-b02a-43c3-b6b2-569be86e36d6
8156db97-7ff6-4caa-a558-b62ae7e80034	f4f8aa5e-6034-4595-a962-248f945a985a
8156db97-7ff6-4caa-a558-b62ae7e80034	b60f060d-23e1-4508-92ab-f634abf7c048
7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	bf36dfdc-7902-4dca-a0f3-3f391afdfea3
7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	4300e002-b01f-4974-8f1a-f14727696e1f
7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	a75eddc6-b02a-43c3-b6b2-569be86e36d6
22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	4cb28500-005c-4c7f-b1af-4fcb4801987a
22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	b60f060d-23e1-4508-92ab-f634abf7c048
a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	52dcd416-af01-4edc-8273-3b9d96958f2d
a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	4300e002-b01f-4974-8f1a-f14727696e1f
a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	93df25b3-cfef-43e6-b34a-43ba407a7ad2
\.


--
-- Data for Name: veterinarians; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.veterinarians ("userId", specialization, "hireDate", bio, "photoUrl", rating) FROM stdin;
c4cb3a71-df86-4a5a-948c-a74b436f186b	Головна лікарка-терапевтка та дерматологиня	2017-03-01 00:00:00	Понад 9 років клінічного досвіду у внутрішній медицині дрібних домашніх тварин. Спеціалізується на складних системних патологіях, алергодерматозах та доказовій профілактиці.	/uploads/vets/vet-01-kovalenko.webp	5
9200ecef-bd06-40f1-8316-5c922da4636a	Провідний хірург мʼяких тканин та ендоскопіст	2016-06-12 00:00:00	Виконує малоінвазивні лапароскопічні втручання, абдомінальні операції та реконструктивну хірургію. Регулярний спікер українських ветеринарних хірургічних конгресів.	/uploads/vets/vet-02-shevchenko.jpg	4.5
bd075ac4-2185-4939-ab5f-d1b65749e678	Ветеринарна стоматологиня та терапевтка	2020-02-15 00:00:00	Проводить професійну ультразвукову санацію ротової порожнини, дентальну рентгенографію, лікування гінгівостоматитів котів та складні хірургічні екстракції.	/uploads/vets/vet-03-bondarenko.png	5
8abe4f2f-2676-43bb-8753-e16deb4bebd4	Лікар-кардіолог, спеціаліст з ехокардіографії	2018-04-10 00:00:00	Експерт із ранньої діагностики гіпертрофічної кардіоміопатії котів, ендокардіозу мітрального клапана собак та ведення пацієнтів із хронічною серцевою недостатністю.	/uploads/vets/vet-04-tkachenko.webp	5
99b81427-7278-4d8f-a3f4-45b9cf773e8f	Лікарка експертної УЗД та візуальної діагностики	2019-09-02 00:00:00	Виконує високоточні ультразвукові обстеження черевної порожнини, щитоподібної залози, судинний доплер та прицільну тонкоголкову біопсію під контролем УЗД.	/uploads/vets/vet-05-kravchenko.jpg	5
b68037ae-a2d7-4d63-8896-2fb033ee2f71	Ортопед-травматолог, хірург опорно-рухового апарату	2017-10-16 00:00:00	Спеціалізується на діагностиці дисплазії суглобів, розривах передньої хрестоподібної звʼязки (TPLO), остеосинтезі переломів та лікуванні патологій колінної чашечки.	/uploads/vets/vet-06-oliinyk.webp	5
ea7de4dd-aa42-4b40-b9e0-9778d65f2104	Лікарка-офтальмологиня, мікрохірургиня ока	2021-01-20 00:00:00	Займається лікуванням виразок рогівки, синдрому сухого ока, глаукоми, увеїтів, а також пластикою повік при завороті та вивороті у брахіцефалічних порід.	/uploads/vets/vet-07-melnyk.png	5
ec2a0654-4d84-4bc9-9376-1cfdccf745ee	Ветеринарний невролог, спеціаліст із патологій хребта	2019-05-13 00:00:00	Діагностує та лікує грижі міжхребцевих дисків, вестибулярні розлади, епілепсію та запальні захворювання центральної і периферичної нервової системи.	/uploads/vets/vet-08-savchenko.webp	4
ccba9926-a466-46e5-b4cb-e2b094464c36	Дерматологиня-алергологиня та клінічна цитологиня	2020-07-06 00:00:00	Допомагає пацієнтам із хронічними отитами, атопічним дерматитом, піодермією та аутоімунними ураженнями шкіри. Самостійно проводить цитологічні дослідження на прийомі.	/uploads/vets/vet-09-boyko.jpg	5
f60e7505-df8a-4b2f-86bb-e1d3d44dbaf2	Анестезіолог-реаніматолог, завідувач стаціонару	2018-11-05 00:00:00	Забезпечує безпечну інгаляційну та регіонарну анестезію для геріатричних і кардіологічних пацієнтів, контролює мультимодальне знеболення та інтенсивну терапію.	/uploads/vets/vet-10-moroz.webp	5
40560969-7271-4ae5-b526-6e8c6ebb2e35	Гастроентерологиня та ветеринарна дієтологиня	2021-04-12 00:00:00	Веде пацієнтів із панкреатитами, запальними захворюваннями кишківника (IBD), холангіогепатитами та складає збалансовані домашні й комерційні лікувальні раціони.	/uploads/vets/vet-11-rudyk.png	5
57a74971-80e4-42d0-a66d-70872b013155	Лікар-нефролог та уролог дрібних тварин	2019-08-19 00:00:00	Спеціалізується на ранній стадіації хронічної хвороби нирок за критеріями IRIS, терапії уролітіазу, бактеріальних циститів та ідіопатичного циститу котів.	/uploads/vets/vet-12-lytvyn.webp	5
f77f0971-4488-459e-8c0c-b9631e47fab6	Ветеринарна ендокринологиня та терапевтка	2020-03-23 00:00:00	Займається стабілізацією цукрового діабету у котів і собак, діагностикою гіпотиреозу, гіпертиреозу, синдрому Кушинга та хвороби Аддісона.	/uploads/vets/vet-13-pavlenko.jpg	5
11a1d7c4-29b3-45c7-8d27-86b0deec24f6	Ветеринарний онколог, хірург-онколог	2017-07-10 00:00:00	Проводить цитологічну та гістологічну верифікацію пухлин, онкохірургічні операції з дотриманням чистих меж резекції та супроводжує метрономну хіміотерапію.	/uploads/vets/vet-14-hrytsenko.webp	5
68912f25-bfed-41f4-824f-79b83d6d9577	Лікарка-ратологиня, спеціалістка з гризунів та кролів	2021-06-01 00:00:00	Лікує кроликів, морських свинок, шиншил, щурів, дегу, тхорів та їжаків. Виконує дентальну корекцію щічних зубів та лікування шлунково-кишкового стазу.	/uploads/vets/vet-15-zakharchuk.png	5
7263af6b-8020-4734-b992-8116c4bfa45a	Орнітолог та герпетолог, лікар екзотичних тварин	2018-08-14 00:00:00	Спеціалізується на хворобах декоративних птахів, черепах, ящірок та амфібій. Консультує щодо мікроклімату тераріумів, УФ-освітлення та метаболічних розладів.	/uploads/vets/vet-16-polishchuk.webp	5
8156db97-7ff6-4caa-a558-b62ae7e80034	Репродуктологиня, акушерка та неонатологиня	2020-09-15 00:00:00	Супроводжує планування вʼязки, УЗД-моніторинг вагітності, неонатальний догляд за цуценятами й кошенятами, а також планову ендоскопічну стерилізацію.	/uploads/vets/vet-17-symonenko.jpg	5
7e3b5831-3b7e-42c6-b208-2ddff7d6bbc2	Лікар цифрової рентгенології та візуальної діагностики	2022-02-01 00:00:00	Проводить рентгенологічні дослідження органів грудної порожнини, контрастні дослідження ШКТ, мієлографію та офіційний скринінг дисплазії кульшових суглобів.	/uploads/vets/vet-18-kuzmenko.webp	4
22eea2f6-89df-42c3-8ec1-7ee99b39b0c8	Лікарка профілактичної медицини, вакцинації та чіпування	2022-05-16 00:00:00	Складає індивідуальні графіки вакцинації за рекомендаціями WSAVA, готує документи й чіпування для виїзду тварин за кордон та веде педіатричні огляди.	/uploads/vets/vet-19-honchar.png	5
a9f94441-79c2-459e-b6fb-5bf6dcb8bc41	Лікар фізичної реабілітації та спортивної медицини тварин	2021-10-04 00:00:00	Розробляє програми відновлення рухливості після ортопедичних і нейрохірургічних операцій, проводить кінезіотерапію, лазерну терапію та корекцію мʼязового тонусу.	/uploads/vets/vet-20-bilous.jpg	5
\.


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: appointments appointments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_pkey PRIMARY KEY (id);


--
-- Name: medical_records medical_records_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_records
    ADD CONSTRAINT medical_records_pkey PRIMARY KEY (id);


--
-- Name: pet_species pet_species_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_species
    ADD CONSTRAINT pet_species_pkey PRIMARY KEY (id);


--
-- Name: pets pets_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pets
    ADD CONSTRAINT pets_pkey PRIMARY KEY (id);


--
-- Name: reviews reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_pkey PRIMARY KEY (id);


--
-- Name: schedules schedules_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schedules
    ADD CONSTRAINT schedules_pkey PRIMARY KEY (id);


--
-- Name: service_categories service_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.service_categories
    ADD CONSTRAINT service_categories_pkey PRIMARY KEY (id);


--
-- Name: services services_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.services
    ADD CONSTRAINT services_pkey PRIMARY KEY (id);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (id);


--
-- Name: tags tags_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tags
    ADD CONSTRAINT tags_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: vet_services vet_services_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.vet_services
    ADD CONSTRAINT vet_services_pkey PRIMARY KEY ("vetId", "serviceId");


--
-- Name: vet_tags vet_tags_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.vet_tags
    ADD CONSTRAINT vet_tags_pkey PRIMARY KEY ("vetId", "tagId");


--
-- Name: veterinarians veterinarians_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.veterinarians
    ADD CONSTRAINT veterinarians_pkey PRIMARY KEY ("userId");


--
-- Name: medical_records_appointmentId_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "medical_records_appointmentId_key" ON public.medical_records USING btree ("appointmentId");


--
-- Name: pet_species_code_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX pet_species_code_key ON public.pet_species USING btree (code);


--
-- Name: pet_species_name_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX pet_species_name_key ON public.pet_species USING btree (name);


--
-- Name: pets_microchipNumber_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "pets_microchipNumber_key" ON public.pets USING btree ("microchipNumber");


--
-- Name: reviews_userId_vetId_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "reviews_userId_vetId_key" ON public.reviews USING btree ("userId", "vetId");


--
-- Name: schedules_vetId_date_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "schedules_vetId_date_key" ON public.schedules USING btree ("vetId", date);


--
-- Name: service_categories_name_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX service_categories_name_key ON public.service_categories USING btree (name);


--
-- Name: sessions_token_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX sessions_token_key ON public.sessions USING btree (token);


--
-- Name: tags_name_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX tags_name_key ON public.tags USING btree (name);


--
-- Name: users_email_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX users_email_key ON public.users USING btree (email);


--
-- Name: appointments appointments_petId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT "appointments_petId_fkey" FOREIGN KEY ("petId") REFERENCES public.pets(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: appointments appointments_serviceId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT "appointments_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES public.services(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: appointments appointments_vetId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT "appointments_vetId_fkey" FOREIGN KEY ("vetId") REFERENCES public.veterinarians("userId") ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: medical_records medical_records_appointmentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_records
    ADD CONSTRAINT "medical_records_appointmentId_fkey" FOREIGN KEY ("appointmentId") REFERENCES public.appointments(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: medical_records medical_records_petId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_records
    ADD CONSTRAINT "medical_records_petId_fkey" FOREIGN KEY ("petId") REFERENCES public.pets(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: medical_records medical_records_vetId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.medical_records
    ADD CONSTRAINT "medical_records_vetId_fkey" FOREIGN KEY ("vetId") REFERENCES public.veterinarians("userId") ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: pets pets_ownerId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pets
    ADD CONSTRAINT "pets_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: pets pets_species_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pets
    ADD CONSTRAINT pets_species_id_fkey FOREIGN KEY (species_id) REFERENCES public.pet_species(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: reviews reviews_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT "reviews_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: reviews reviews_vetId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT "reviews_vetId_fkey" FOREIGN KEY ("vetId") REFERENCES public.veterinarians("userId") ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: schedules schedules_vetId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schedules
    ADD CONSTRAINT "schedules_vetId_fkey" FOREIGN KEY ("vetId") REFERENCES public.veterinarians("userId") ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: services services_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.services
    ADD CONSTRAINT services_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.service_categories(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: sessions sessions_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT "sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: vet_services vet_services_serviceId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.vet_services
    ADD CONSTRAINT "vet_services_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES public.services(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: vet_services vet_services_vetId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.vet_services
    ADD CONSTRAINT "vet_services_vetId_fkey" FOREIGN KEY ("vetId") REFERENCES public.veterinarians("userId") ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: vet_tags vet_tags_tagId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.vet_tags
    ADD CONSTRAINT "vet_tags_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES public.tags(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: vet_tags vet_tags_vetId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.vet_tags
    ADD CONSTRAINT "vet_tags_vetId_fkey" FOREIGN KEY ("vetId") REFERENCES public.veterinarians("userId") ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: veterinarians veterinarians_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.veterinarians
    ADD CONSTRAINT "veterinarians_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--


