import projects from './data/website-projects.json' with { type: 'json' }

const translations: Record<string, { excerpt: string; challenge: string; solution: string; results: string; captions: string[] }> = {
  'danau-cipeucang': {
    excerpt: 'A destination profile for Lake Cipeucang in Cimuning, with area information, attractions, a map, and a gallery.',
    challenge: 'Destination information needs to introduce Lake Cipeucang while explaining its surroundings and water catchment role. Sources, visiting conditions, and the status of the visuals need to be clear.',
    solution: 'The profile covers the lake, attractions, visitor information, facilities and maps, a gallery, and references. Section navigation and directions help visitors explore the information on desktop and mobile.',
    results: 'The profile brings together introductory destination information and public references. The website explains that it is not an official management site; generated visuals are labelled as AI illustrations rather than location photography.',
    captions: ['Lake Cipeucang desktop homepage; the source site labels the lake image as an AI illustration.', 'Attractions and destination information in context.', 'Illustration gallery with explanations of sources and visual status.', 'Lake Cipeucang homepage on a phone.'],
  },
  'arka-kasir-umkm': {
    excerpt: 'The Android download page for the ARKA point of sale app, part of the Cimuning small business digitalisation ecosystem.',
    challenge: 'Small business owners need a clear way to obtain ARKA and understand how to install it on Android. Download information needs to be easy to find and support the main purpose of the page.',
    solution: 'The page places the ARKA introduction and APK download button first, followed by a three-step installation guide and file information. Links to the business directory and E-Modul connect it to Cimuning Digital Hub.',
    results: 'Visitors can learn about the app, find the APK download, and read installation instructions on one responsive page. The mockups show the ARKA distribution website; the Android app interface is not part of this documentation.',
    captions: ['ARKA introduction and Android APK download page.', 'The three-step ARKA installation guide.', 'The ARKA download page on a phone.'],
  },
  'e-modul-cimuning': {
    excerpt: 'An online reader for Cimuning small business and cooperative digitalisation materials, with page navigation, zoom controls, and PDF access.',
    challenge: 'Learning materials about digitalisation for small businesses and cooperatives need to be readable directly in a browser. Readers need page navigation and size adjustments without first downloading the document.',
    solution: 'The website provides a PDF reader with page numbers, previous and next buttons, zoom, fit mode, full screen, and links to open and download the PDF. The Smart Society module cover and lessons appear in a dedicated reading area.',
    results: 'The 56-page module can be explored through the reader on desktop and mobile. The documentation shows its cover, content pages, and the reading controls available on the website.',
    captions: ['The Smart Society module cover in the desktop PDF reader.', 'An E-Modul content page and page navigation controls.', 'Learning materials in the E-Modul reader.', 'The E-Modul reader on a phone.'],
  },
  'rw-024-cimuning': {
    excerpt: 'A community profile website for RW 024 Cimuning, with a committee structure, service guides, facilities, a gallery, and contact information.',
    challenge: 'Neighbourhood, committee, and resident service information needs to form one easy-to-explore profile. The design also needs space for administrative guides, shared facilities, and activity documentation.',
    solution: 'Navigation connects the homepage, profile, committee, guides, facilities, gallery, and contact section. The committee structure and RT list are separate from service guides, with a categorised gallery and a form for preparing WhatsApp messages.',
    results: 'The website design provides an information structure for the RW 024 profile. The source site labels all content as demo data; population figures, names, facilities, and contacts in the mockups are design examples rather than verified resident data.',
    captions: ['RW 024 homepage; the source site labels its content as demo data.', 'Committee structure and RT list in the RW 024 profile design; demo data.', 'Neighbourhood gallery with activity filters; example content from the source site.', 'RW 024 homepage design on a phone; demo data.'],
  },
  'rw-007-cimuning': {
    excerpt: 'A community website for RW 007 Cimuning, introducing the neighbourhood, committee, local services, and resident activities.',
    challenge: 'The neighbourhood profile needs to connect area information with practical resident needs, such as finding committee members, preparing documents, and locating communication channels. It needs to be readable on small and large screens.',
    solution: 'The website brings together the area profile, committee and RT list, service guides, facilities and locations, gallery, and contacts. Gallery filters help visitors browse activities; the contact form prepares a message to continue through WhatsApp.',
    results: 'The RW 007 profile design shows how visitors can explore neighbourhood information and contacts. Identities, statistics, facilities, activities, and contacts on the site are treated as example design data rather than verified official information.',
    captions: ['RW 007 Cimuning profile homepage design; example content.', 'Administrative service and resident guides in the RW 007 design.', 'Resident activity gallery with category filters; example content from the source site.', 'RW 007 profile design on a phone; example content.'],
  },
  'surat-pengantar-digital-cimuning': {
    excerpt: 'A digital introduction letter platform for residents of RT 01–04 / RW 019 Cimuning, with service information and application guides.',
    challenge: 'Residents need to understand letter types, requirements, and the application sequence before entering the administrative service. Resident, committee, and administrator access also needs clear separation.',
    solution: 'Public pages introduce letter options, step-by-step guidance, resident registration, and account access. The service description explains document submission, RT to RW checks, and status tracking. A quick guide introduces the process to new users.',
    results: 'The website provides an entry point and guides for the digital letter service in the area named on the site. The gallery documents public pages and resident access; review processes, private data, and authenticated dashboards are not shown.',
    captions: ['The digital letter service homepage after closing the introductory guide.', 'The digital introduction letter service selection page.', 'Public guidance for preparing and applying for a letter.', 'Resident login page without private account information.', 'The digital letter service homepage on a phone.'],
  },
  'dh-operation-command-center': {
    excerpt: 'The DH OCC access portal for operator assignments and daily site operation checks.',
    challenge: 'A site operations system needs an entry point that explains its purpose and directs users to account access. The introduction needs to communicate the operator assignment context without exposing internal operational information.',
    solution: 'The login page combines operational imagery with username and password fields, an account recovery link, and guidance to contact the site administrator. The application introduction names Line Up, Mine Dispatch, and FTW evidence as its operational context.',
    results: 'The portal provides publicly accessible login and account recovery pages. Mockups show only those public pages on desktop and mobile; authenticated dashboard features and operational data are not shown or claimed to have been tested.',
    captions: ['DH OCC login page introducing the operator assignment system.', 'The DH OCC account recovery page, without sending a reset request.', 'The DH OCC login page on a phone; the dashboard requires an account.'],
  },
  'sistem-pembayaran-spp': {
    excerpt: 'A web application for school tuition administration, with student bills and revenue reports by school unit.',
    challenge: 'School operators need one place to check student bills, record payments, and review transactions by school unit and period.',
    solution: 'The app provides unit-based access, a student directory, payment entry, bill status, and financial reports. A dashboard summarises daily transactions.',
    results: 'The gallery shows the application running locally with sample data.',
    captions: ['Daily transaction dashboard with revenue summaries by school unit.', 'Demo student directory with search and class filters.', 'Payment form and bill details for a demo student.', 'School revenue and transaction report with sample data.', 'School Tuition Payment System sign-in page.', 'School Tuition Payment System on a phone.'],
  },
  kiyometa: {
    excerpt: 'An industrial company website for Yamato Welding Industries, with Japanese and English versions, a product catalogue, and case studies.',
    challenge: 'Visitors need to understand the welding and metalworking services, find relevant products, and see examples of their use before contacting the company.',
    solution: 'The navigation connects the company profile, technology and services, product and equipment catalogue, case studies, and contact page. A Japanese and English language switcher is available in the main menu.',
    results: 'The gallery follows the website from the company introduction through the catalogue, case studies, and contact page. It shows the homepage in Japanese and English, including the mobile layout.',
    captions: ['Yamato Welding Industries desktop homepage in Japanese.', 'Yamato Welding Industries company profile.', 'Industrial technology and services page.', 'Industrial product and equipment catalogue.', 'Case study listing with examples of how the services are used.', 'Contact page and enquiry form.', 'Website homepage in English.', 'Yamato Welding Industries homepage on a phone.'],
  },
}

export const englishProjects: Record<string, string> = {
  'Website Komunitas': 'Community Website',
  'ARKA — Kasir UMKM Cimuning': 'ARKA — Cimuning Point of Sale',
  'Profil RW 024 Cimuning': 'RW 024 Cimuning Profile',
  'Profil RW 007 Cimuning': 'RW 007 Cimuning Profile',
  'Surat Pengantar Digital Cimuning': 'Cimuning Digital Letter Service',
  'Sistem Pembayaran SPP': 'School Tuition Payment System',
}
for (const project of projects) {
  const translated = translations[project.slug]
  if (!translated) continue
  for (const field of ['excerpt', 'challenge', 'solution', 'results'] as const) englishProjects[project[field]] = translated[field]
  project.screens.forEach((screen, index) => { if (translated.captions[index]) englishProjects[screen.caption] = translated.captions[index] })
}
