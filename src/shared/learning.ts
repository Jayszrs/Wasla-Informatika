import type { Locale } from './i18n'

export type CourseId = 'coding' | 'network' | 'cyber-security'

type Lesson = {
  title: string
  theory: string
  practice: string
  example?: string
  question: string
  options: [string, string, string]
  answer: number
  explanation: string
}

type CourseContent = {
  title: string
  summary: string
  lessons: Lesson[]
}

type Course = {
  id: CourseId
  art: 'software' | 'network' | 'security'
  reference: { name: string; url: string }
  content: Record<Locale, CourseContent>
}

const html = '<main>\n  <h1>Klub Coding</h1>\n  <p>Kita belajar setiap Sabtu.</p>\n</main>'
const css = '.cards {\n  display: grid;\n  gap: 1rem;\n}\n\n@media (min-width: 40rem) {\n  .cards { grid-template-columns: 1fr 1fr; }\n}'
const js = 'const button = document.querySelector("#join");\nconst message = document.querySelector("#message");\n\nbutton.addEventListener("click", () => {\n  message.textContent = "Sampai jumpa!";\n});'

export const courses: Course[] = [
  {
    id: 'coding', art: 'software', reference: { name: 'MDN Learn Web Development', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development' },
    content: {
      id: {
        title: 'Coding Web Dasar', summary: 'Buat halaman pertamamu dengan HTML, tata tampilannya dengan CSS, lalu tambahkan interaksi JavaScript.',
        lessons: [
          {
            title: 'Struktur halaman HTML', theory: 'HTML memberi makna pada isi halaman. Elemen main menandai isi utama, h1 menjadi judul utama, dan p membungkus satu paragraf. Judul yang berurutan membantu pembaca menavigasi struktur halaman.',
            practice: 'Simpan contoh sebagai index.html dan buka di browser. Tambahkan h2 untuk jadwal dan tautan a dengan atribut href menuju laman komunitas pilihanmu.', example: html,
            question: 'Elemen mana yang paling tepat untuk judul utama halaman?', options: ['<p>', '<h1>', '<main>'], answer: 1,
            explanation: 'h1 adalah heading tingkat pertama. main menandai area isi utama dan p menandai paragraf.',
          }, {
            title: 'Tata letak responsif dengan CSS', theory: 'CSS mengatur tampilan elemen. Pendekatan mobile-first menulis aturan umum untuk layar kecil terlebih dahulu, lalu menambah perubahan melalui media query saat ruang layar bertambah.',
            practice: 'Bungkus dua elemen article dengan div berkelas cards. Tempel CSS ke dalam elemen style di head, lalu ubah ukuran jendela untuk melihat peralihan dari satu ke dua kolom.', example: css,
            question: 'Dengan CSS ini, kapan dua kolom mulai digunakan?', options: ['Di bawah 40rem', 'Setiap kali ada dua artikel', 'Pada lebar viewport minimal 40rem'], answer: 2,
            explanation: 'min-width mengaktifkan aturan tambahan pada batas tersebut dan setiap lebar layar yang lebih besar.',
          }, {
            title: 'Interaksi dasar JavaScript', theory: 'JavaScript dapat menanggapi aksi pengguna melalui event. addEventListener menerima nama event dan fungsi. textContent mengubah teks elemen tanpa memprosesnya sebagai HTML.',
            practice: 'Tambahkan button dengan id join dan p dengan id message. Jalankan kode di dalam script sebelum penutup body, klik tombol, lalu ubah pesan yang ditampilkan.', example: js,
            question: 'Kapan fungsi dalam contoh dipanggil?', options: ['Saat tombol diklik', 'Saat CSS selesai dimuat', 'Setiap lima detik'], answer: 0,
            explanation: 'Fungsi didaftarkan untuk event click pada tombol, sehingga browser memanggilnya saat tombol diaktifkan.',
          },
        ],
      },
      en: {
        title: 'Web Coding Basics', summary: 'Build your first page with HTML, style it with CSS, and add an interaction with JavaScript.',
        lessons: [
          {
            title: 'HTML page structure', theory: 'HTML gives meaning to a page. The main element identifies its main content, h1 provides a top-level heading, and p wraps a paragraph. A heading hierarchy helps readers navigate the page.',
            practice: 'Save the example as index.html and open it in a browser. Add an h2 for the schedule and an a element with an href to a community page of your choice.', example: html,
            question: 'Which element is most appropriate for the main heading?', options: ['<p>', '<h1>', '<main>'], answer: 1,
            explanation: 'h1 is a first-level heading. main identifies the main content and p marks a paragraph.',
          }, {
            title: 'Responsive CSS layouts', theory: 'CSS styles elements. Mobile-first layouts start with rules for a narrow screen and add changes through a media query as more space becomes available.',
            practice: 'Wrap two article elements in a div with the cards class. Place the CSS in a style element in head, then resize your browser to see the layout switch columns.', example: css,
            question: 'When does this CSS use two columns?', options: ['Below 40rem', 'Whenever there are two articles', 'At a viewport width of 40rem or more'], answer: 2,
            explanation: 'min-width applies the extra rules at the stated width and at wider sizes.',
          }, {
            title: 'Basic JavaScript interactions', theory: 'JavaScript can react to actions with events. addEventListener takes the event name and a function. textContent updates text without interpreting it as HTML.',
            practice: 'Add a button with the id join and a paragraph with the id message. Put the example in a script before the closing body tag. Click the button and try editing the displayed message.', example: js,
            question: 'When does the example call the function?', options: ['When the button is clicked', 'When CSS finishes loading', 'Every five seconds'], answer: 0,
            explanation: 'The function listens for the click event on the button and runs when the button is activated.',
          },
        ],
      },
    },
  },
  {
    id: 'network', art: 'network', reference: { name: 'Cisco · Networking Basics', url: 'https://www.cisco.com/c/en/us/support/docs/smb/routers/cisco-rv-series-small-business-routers/kmgmt-1080-New-to-Cisco-Business-General-Glossary.html' },
    content: {
      id: {
        title: 'Jaringan Komputer Dasar', summary: 'Kenali peran perangkat jaringan, baca pengaturan IP, dan pecahkan masalah koneksi dengan langkah terurut.',
        lessons: [
          {
            title: 'LAN, switch, dan router', theory: 'LAN menghubungkan perangkat di area lokal. Switch meneruskan lalu lintas di LAN kabel. Router meneruskan paket antarjaringan, misalnya dari LAN rumah ke jaringan penyedia internet. Satu perangkat rumahan bisa menggabungkan router, switch, dan access point.',
            practice: 'Gambar dua komputer yang tersambung ke switch, lalu hubungkan switch ke router. Tandai jalur komunikasi lokal dan jalur yang dipakai menuju jaringan di luar LAN.',
            question: 'Perangkat mana yang menghubungkan dua jaringan IP berbeda?', options: ['Switch lapisan 2', 'Router', 'Kabel Ethernet'], answer: 1,
            explanation: 'Router meneruskan paket antarjaringan. Switch lapisan 2 menangani lalu lintas lokal berdasarkan alamat MAC.',
          }, {
            title: 'Alamat IP, DHCP, dan DNS', theory: 'Alamat IP membantu mengidentifikasi antarmuka jaringan. DHCP dapat membagikan alamat dan pengaturan jaringan otomatis. DNS menerjemahkan nama host menjadi informasi seperti alamat IP.',
            practice: 'Buka detail koneksi pada laptop atau HP sendiri. Temukan alamat IP, gateway, dan DNS. Catat fungsi masing-masing tanpa membagikan pengaturan jaringanmu.',
            question: 'Layanan apa yang mencari alamat IP berdasarkan nama host?', options: ['DHCP', 'Gateway', 'DNS'], answer: 2,
            explanation: 'Salah satu tugas DNS ialah mencari catatan alamat untuk nama host. DHCP memberikan konfigurasi jaringan kepada perangkat.',
          }, {
            title: 'Memeriksa koneksi secara bertahap', theory: 'Mulai dari gejala yang bisa diamati. Periksa status Wi‑Fi atau kabel, lalu konfigurasi IP dan gateway. Bila satu perangkat bermasalah, bandingkan dengan perangkat lain di jaringan yang sama untuk mempersempit penyebab.',
            practice: 'Buat daftar periksa untuk skenario laptop gagal membuka situs. Tulis apa yang akan dicek pertama dan bagaimana hasilnya menentukan pemeriksaan berikutnya.',
            question: 'Satu laptop offline sementara HP di Wi‑Fi yang sama berfungsi. Apa yang diperiksa dulu?', options: ['Status Wi‑Fi dan pengaturan jaringan laptop', 'Reset perangkat jaringan kantor', 'Bongkar perangkat keras laptop'], answer: 0,
            explanation: 'Gejala hanya muncul di laptop. Pemeriksaan lokal adalah langkah awal yang memberi petunjuk tanpa mengganggu perangkat lain.',
          },
        ],
      },
      en: {
        title: 'Computer Networking Basics', summary: 'Identify common networking devices, read IP settings, and troubleshoot a connection in a sensible order.',
        lessons: [
          {
            title: 'LANs, switches, and routers', theory: 'A LAN connects devices in a local area. A switch forwards traffic on a wired LAN. A router forwards packets between networks, such as a home LAN and an internet provider. One home device can combine a router, a switch, and an access point.',
            practice: 'Draw two computers connected to a switch, then connect the switch to a router. Mark the local path and the path to a network outside the LAN.',
            question: 'Which device connects two different IP networks?', options: ['A layer 2 switch', 'A router', 'An Ethernet cable'], answer: 1,
            explanation: 'A router forwards packets between networks. A layer 2 switch handles local traffic using MAC addresses.',
          }, {
            title: 'IP addresses, DHCP, and DNS', theory: 'An IP address identifies a network interface. DHCP can assign an address and network settings automatically. DNS translates host names into information such as IP addresses.',
            practice: 'Open the connection details on your own device. Find its IP address, gateway, and DNS settings. Note their roles privately without sharing your network configuration.',
            question: 'Which service looks up an IP address for a host name?', options: ['DHCP', 'Gateway', 'DNS'], answer: 2,
            explanation: 'DNS can look up address records for a host name. DHCP supplies a device with network configuration.',
          }, {
            title: 'Troubleshooting a connection', theory: 'Start from observable symptoms. Check Wi‑Fi or cable status, then IP and gateway configuration. If one device is affected, compare it to another device on the same network to narrow down the cause.',
            practice: 'Make a checklist for a laptop that cannot open a website. Write down what you would check first and how the result would determine your next check.',
            question: 'One laptop is offline while a phone on the same Wi‑Fi works. What should you check first?', options: ['The laptop’s Wi‑Fi status and network settings', 'Reset the office network equipment', 'Take apart the laptop'], answer: 0,
            explanation: 'The symptom occurs only on the laptop. A local check gives you a clue without disrupting other devices.',
          },
        ],
      },
    },
  },
  {
    id: 'cyber-security', art: 'security', reference: { name: 'NCSC · Staying Secure Online', url: 'https://www.ncsc.gov.uk/collection/top-tips-for-staying-secure-online' },
    content: {
      id: {
        title: 'Cyber Security Defensif', summary: 'Lindungi akun, kenali phishing, dan siapkan langkah sederhana untuk menjaga perangkat serta data.',
        lessons: [
          {
            title: 'Kata sandi dan MFA', theory: 'Gunakan kata sandi unik untuk tiap akun agar kebocoran pada satu layanan tidak membuka akun lain. Password manager membantu menyimpannya. MFA menambah faktor verifikasi di luar kata sandi, misalnya kunci keamanan atau aplikasi autentikator.',
            practice: 'Pilih satu akun pribadimu. Tinjau pengaturan keamanannya, cek opsi MFA, dan baca cara pemulihannya. Jangan masukkan kata sandi, kode OTP, atau kode cadangan ke formulir kelas ini.',
            question: 'Kebiasaan mana yang paling membantu membatasi dampak kebocoran kata sandi?', options: ['Memakai kata sandi yang sama di banyak akun', 'Memakai kata sandi unik dan mengaktifkan MFA', 'Mengirimkan OTP agar mudah ditemukan'], answer: 1,
            explanation: 'Kata sandi unik mengurangi risiko antar akun. MFA menambah perlindungan ketika kata sandi diketahui pihak lain.',
          }, {
            title: 'Mengenali dan melaporkan phishing', theory: 'Pesan phishing sering memakai desakan waktu atau menyamar sebagai pihak yang dikenal. Bila pesan meminta kredensial atau pembayaran, periksa permintaan lewat kontak resmi yang sudah diketahui dan gunakan kanal pelaporan organisasi jika tersedia.',
            practice: 'Untuk contoh pesan fiktif “Akun ditutup hari ini. Masukkan OTP lewat tautan ini”, tulis dua tanda bahaya dan satu cara mengonfirmasi pesan melalui kanal resmi tanpa membuka tautannya.',
            question: 'Pesan mendesak meminta OTP melalui tautan. Apa langkah yang tepat?', options: ['Balas dengan OTP', 'Pakai tautannya untuk menguji apakah situs asli', 'Verifikasi lewat aplikasi atau kanal resmi yang sudah dikenal'], answer: 2,
            explanation: 'Hubungi layanan melalui jalur yang kamu ketahui sebelumnya. Hindari memakai tautan dan kontak di pesan yang sedang diperiksa.',
          }, {
            title: 'Pembaruan dan cadangan data', theory: 'Pembaruan menutup masalah yang sudah diperbaiki oleh vendor. Cadangan bisa memulihkan data jika perangkat hilang, rusak, atau file terhapus. Uji pemulihan pada file contoh agar tahu cadangan dapat digunakan.',
            practice: 'Cadangkan satu file latihan ke lokasi kedua. Pulihkan dengan nama berbeda dan bandingkan isinya. Catat cara mengaktifkan pembaruan otomatis di perangkatmu.',
            question: 'Bagaimana memastikan cadangan dapat dipakai saat diperlukan?', options: ['Uji pemulihan file contoh', 'Lihat nama folder cadangan saja', 'Hapus versi asli sebelum memeriksa cadangan'], answer: 0,
            explanation: 'Uji pemulihan memastikan salinan dapat diakses dan file yang diharapkan benar-benar bisa dipulihkan.',
          },
        ],
      },
      en: {
        title: 'Defensive Cybersecurity', summary: 'Protect accounts, recognise phishing, and build simple habits that protect your devices and data.',
        lessons: [
          {
            title: 'Passwords and MFA', theory: 'Use unique passwords so a leak at one service does not open your other accounts. A password manager can store them. MFA adds a verification factor beyond the password, such as a security key or authenticator app.',
            practice: 'Choose one account you own. Review its security settings, find the MFA options, and read the recovery instructions. Keep passwords, one-time codes, and recovery codes outside this class.',
            question: 'Which habit best limits the impact of a leaked password?', options: ['Reuse the same password across accounts', 'Use unique passwords and enable MFA', 'Send your one-time code so it is easy to find'], answer: 1,
            explanation: 'Unique passwords reduce the risk across accounts. MFA adds protection if someone learns your password.',
          }, {
            title: 'Recognising and reporting phishing', theory: 'Phishing messages often use urgency or impersonate someone you recognise. If a message asks for credentials or payment, verify the request through a known official contact and use your organisation’s reporting channel if available.',
            practice: 'For a fictional “Your account closes today. Enter your one-time code using this link” message, identify two warning signs and one way to verify it through an official channel without opening the link.',
            question: 'An urgent message asks for a one-time code via a link. What should you do?', options: ['Reply with the code', 'Follow the link to check whether it is real', 'Verify through a known official app or contact channel'], answer: 2,
            explanation: 'Reach the service using a channel you already know. Avoid links and contact information from the message under review.',
          }, {
            title: 'Updates and backups', theory: 'Updates address issues the vendor has fixed. Backups can recover data if a device is lost, damaged, or a file is deleted. Test a restore with a sample file to check that the backup works.',
            practice: 'Back up one practice file to a second location. Restore it with a different file name and compare the contents. Record how to turn on automatic updates on your device.',
            question: 'How do you check whether a backup will work when needed?', options: ['Test restoring a sample file', 'Check only the name of the backup folder', 'Delete the original before checking the backup'], answer: 0,
            explanation: 'A restore test checks that you can access the copy and recover the file you expect.',
          },
        ],
      },
    },
  },
]
