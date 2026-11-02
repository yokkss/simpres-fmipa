import {
  ArticleItem,
  CompetitionItem,
  ReviewItem,
  StudentProfile,
  StudentListItem,
  CompetitionSubmissionItem,
} from "../types"

export const initialCompetitions: CompetitionItem[] = [
  {
    title: "Lomba Karya Tulis Ilmiah",
    category: "Akademik",
    deadline: "28 September 2026",
    organizer: "Universitas Airlangga",
    color: "akademik",
    description:
      "Ajang penulisan ilmiah nasional untuk menumbuhkan ide solutif mahasiswa dalam menghadapi tantangan global.",
  },
  {
    title: "Data Science Challenge",
    category: "Akademik",
    deadline: "4 Oktober 2026",
    organizer: "Data Academy Indonesia",
    color: "akademik",
    description:
      "Tantangan analisis big data, machine learning, dan visualisasi interaktif untuk pemecahan masalah riil.",
  },
  {
    title: "Kompetisi Inovasi Mahasiswa",
    category: "Akademik",
    deadline: "12 Oktober 2026",
    organizer: "Kemendikbudristek",
    color: "akademik",
    description:
      "Kompetisi penciptaan prototipe teknologi dan inovasi produk bernilai guna tinggi bagi masyarakat.",
  },
  {
    title: "Pekan Olahraga & Seni Mahasiswa",
    category: "Non Akademik",
    deadline: "18 Oktober 2026",
    organizer: "BAPOMI & Kemendikbudristek",
    color: "non-akademik",
    description:
      "Ajang kompetisi minat bakat, cabang olahraga prestasi, dan kreativitas seni mahasiswa tingkat nasional.",
  },
  {
    title: "National Business Plan Competition",
    category: "Non Akademik",
    deadline: "25 Oktober 2026",
    organizer: "HIPMI Perguruan Tinggi",
    color: "non-akademik",
    description:
      "Kompetisi rancangan kewirausahaan dan inkubasi usaha rintisan mandiri bagi mahasiswa seluruh Indonesia.",
  },
]

export const initialArticles: ArticleItem[] = [
  {
    title: "Mahasiswa FMIPA Raih Medali Emas ONMIPA 2026",
    date: "14 Sep 2026",
    category: "Akademik dan Ilmiah",
    student: "Ni Made Ayu Lestari",
    program: "Matematika • Angkatan 2023",
    award: "Medali Emas Bidang Matematika",
    event: "Olimpiade Nasional Matematika dan Ilmu Pengetahuan Alam 2026",
    level: "Nasional",
    image:
      "https://images.unsplash.com/photo-1678340458883-bc4aeea11f15?auto=format&fit=crop&w=1200&q=85",
    credit: "Jantri Simbolon",
    description:
      "Ayu berhasil meraih medali emas setelah melewati seleksi universitas, wilayah, dan babak nasional. Pencapaian ini lahir dari konsistensi latihan serta pendampingan intensif dosen FMIPA.",
    quote:
      "Dukungan dosen pembimbing dan teman-teman menjadi energi terbesar selama proses persiapan. Semoga pencapaian ini dapat memotivasi mahasiswa lain untuk berani melangkah.",
  },
  {
    title: "Tim Informatika Juara Kompetisi Inovasi Nasional",
    date: "11 Sep 2026",
    category: "Teknologi dan Inovasi",
    student: "Salomon & Tim",
    program: "Informatika • Angkatan 2023",
    award: "Juara 1 Kategori Solusi Digital",
    event: "Kompetisi Inovasi Mahasiswa Nasional 2026",
    level: "Nasional",
    image:
      "https://images.unsplash.com/photo-1678340458954-bd5c98b55c20?auto=format&fit=crop&w=1200&q=85",
    credit: "Jantri Simbolon",
    description:
      "Tim mengembangkan platform pemantauan kualitas lingkungan berbasis data yang membantu komunitas mengambil keputusan secara cepat. Inovasi dinilai unggul dari aspek dampak, implementasi, dan keberlanjutan.",
    quote:
      "Kolaborasi tim dan bimbingan dari para dosen membuktikan bahwa ide solusi teknologi mahasiswa FMIPA mampu bersaing dan memberikan solusi nyata untuk keberlanjutan.",
  },
  {
    title: "Prestasi Membanggakan di Ajang PKM Tingkat Nasional",
    date: "6 Sep 2026",
    category: "Akademik dan Ilmiah",
    student: "Kadek Dwi Maharani",
    program: "Kimia • Angkatan 2022",
    award: "Finalis Terbaik PKM-Riset Eksakta",
    event: "Pekan Ilmiah Mahasiswa Nasional 2026",
    level: "Nasional",
    image:
      "https://images.unsplash.com/photo-1756272577466-50610762ed98?auto=format&fit=crop&w=1200&q=85",
    credit: "Raka Rahmadani",
    description:
      "Riset mengenai material ramah lingkungan karya Maharani berhasil masuk jajaran finalis terbaik. Penelitian tersebut menawarkan pendekatan baru untuk mengolah limbah menjadi material bernilai guna.",
    quote:
      "Ketekunan dalam penelitian laboratorium dan bimbingan intensif membuka jalan inovasi material ramah lingkungan. Kami berharap riset ini terus berkembang dan berdampak luas.",
  },
  {
    title: "Atlet Silat FMIPA Raih Medali Emas Kejuaraan Nasional",
    date: "2 Sep 2026",
    category: "Olahraga",
    student: "Kadek Dwi Maharani",
    program: "Kimia • Angkatan 2022",
    award: "Medali Emas Tanding Putri",
    event: "Kejuaraan Pencak Silat Mahasiswa Nasional 2026",
    level: "Nasional",
    image:
      "https://images.unsplash.com/photo-1517649763962-0c623266ddc0?auto=format&fit=crop&w=1200&q=85",
    credit: "BAPOMI",
    description:
      "Menampilkan teknik prima dan ketenangan mental, Maharani sukses mengalahkan lawan-lawannya hingga meraih podium tertinggi pada kejuaraan pencak silat antar perguruan tinggi se-Indonesia.",
    quote:
      "Prestasi di gelanggang silat membuktikan dedikasi dan disiplin mahasiswa FMIPA dalam menyeimbangkan capaian akademik dan keolahragaan.",
  },
  {
    title: "Delegasi FMIPA Raih Juara 1 Festival Seni Budaya Nusantara",
    date: "24 Agu 2026",
    category: "Seni dan Budaya",
    student: "Komang Ayu Sri Wahyuni & Tim",
    program: "Biologi • Angkatan 2022",
    award: "Juara 1 Seni Tari Tradisional",
    event: "Pekan Seni Mahasiswa Nasional (Peksiminas) 2026",
    level: "Nasional",
    image:
      "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=85",
    credit: "Peksiminas",
    description:
      "Koreografi memukau yang memadukan keanggunan tari Bali dengan narasi pelestarian keanekaragaman hayati sukses memikat dewan juri di panggung seni nasional.",
    quote:
      "Melestarikan akar budaya Bali sekaligus menyampaikan pesan sains lingkungan melalui seni adalah kebanggaan terbesar bagi kami.",
  },
  {
    title: "Inovasi Start-up Eco-Solution Mahasiswa FMIPA Raih Hibah Nasional",
    date: "18 Agu 2026",
    category: "Kewirausahaan",
    student: "Wayan Gede Aditya & Tim",
    program: "Fisika • Angkatan 2023",
    award: "Pendanaan Utama P2MW & Juara 1 Pitching",
    event: "Program Pembinaan Mahasiswa Wirausaha 2026",
    level: "Nasional",
    image:
      "https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=1200&q=85",
    credit: "Belmawa Kemendikbudristek",
    description:
      "Mengusung unit purifikasi air mandiri berbiaya terjangkau berbasis fotokatalis, tim rintisan wirausaha FMIPA meraih pendanaan penuh inkubasi bisnis nasional.",
    quote:
      "Kami membuktikan riset laboratorium fisika dapat ditransformasikan menjadi produk wirausaha bernilai komersial tinggi.",
  },
  {
    title: "Pengabdian Desa Digital FMIPA Dapatkan Penghargaan Nasional",
    date: "10 Agu 2026",
    category: "Pengabdian dan Sosial",
    student: "Ketut Bagus Dharmawan & Tim",
    program: "Farmasi • Angkatan 2021",
    award: "Program Pengabdian Terbaik Berdampak Sosial",
    event: "Anugerah Abdimas Mahasiswa Indonesia 2026",
    level: "Nasional",
    image:
      "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=85",
    credit: "Direktorat Riset & Pengabdian",
    description:
      "Pemberdayaan kelompok tani tanaman obat tradisional di desa penyangga melalui digitalisasi rantai pasok dan standarisasi higienis produk herbal lokal.",
    quote:
      "Dampak sosial yang nyata bagi masyarakat desa adalah tolak ukur keberhasilan ilmu pengetahuan yang kami pelajari di kampus.",
  },
]

export const initialReviews: ReviewItem[] = [
  {
    id: 1,
    student: "Ni Made Ayu Lestari",
    nim: "2308561024",
    prodi: "Matematika",
    title: "Medali Emas ONMIPA Matematika",
    event: "Olimpiade Nasional Matematika dan Ilmu Pengetahuan Alam 2026",
    rank: "Medali Emas (Juara 1)",
    category: "Akademik dan Ilmiah",
    level: "Nasional",
    date: "14 Sep 2026",
    document: "sertifikat-onmipa.pdf",
    photo:
      "https://images.unsplash.com/photo-1678340458883-bc4aeea11f15?auto=format&fit=crop&w=1200&q=85",
    description:
      "Ayu berhasil meraih medali emas setelah melewati seleksi universitas, wilayah, dan babak nasional.",
    quote:
      "Dukungan dosen pembimbing dan teman-teman menjadi energi terbesar selama proses persiapan.",
    status: "Menunggu",
    organizer: "Balai Pengembangan Talenta Indonesia",
    location: "Bandung / Hybrid",
    skpiPoints: 40,
    filesCount: 1,
  },
  {
    id: 2,
    student: "Salomon",
    nim: "2308561001",
    prodi: "Informatika",
    title: "Juara 2 Kompetisi Data Science",
    event: "Data Science National Challenge 2026",
    rank: "Juara 2",
    category: "Teknologi dan Inovasi",
    level: "Nasional",
    date: "12 Sep 2026",
    document: "sertifikat-data-science.pdf",
    photo:
      "https://images.unsplash.com/photo-1678340458954-bd5c98b55c20?auto=format&fit=crop&w=1200&q=85",
    description:
      "Pengembangan platform pemantauan kualitas lingkungan berbasis data yang membantu komunitas mengambil keputusan secara cepat.",
    quote:
      "Kolaborasi tim dan bimbingan dari para dosen membuktikan bahwa ide solusi teknologi mahasiswa FMIPA mampu bersaing.",
    status: "Menunggu",
    organizer: "Data Academy Indonesia",
    location: "Jakarta / Online",
    skpiPoints: 30,
    filesCount: 2,
  },
  {
    id: 3,
    student: "Kadek Dwi Maharani",
    nim: "2208551045",
    prodi: "Kimia",
    title: "Juara 1 Kejuaraan Pencak Silat",
    event: "Kejuaraan Pencak Silat Mahasiswa Nasional 2026",
    rank: "Juara 1 / Medali Emas",
    category: "Olahraga",
    level: "Nasional",
    date: "6 Sep 2026",
    document: "sertifikat-pencak-silat.pdf",
    photo:
      "https://images.unsplash.com/photo-1756272577466-50610762ed98?auto=format&fit=crop&w=1200&q=85",
    description:
      "Pencapaian atlet pencak silat FMIPA di tingkat nasional dengan dedikasi dan teknik tinggi.",
    quote:
      "Prestasi di gelanggang silat membuktikan dedikasi dan disiplin mahasiswa FMIPA.",
    status: "Disetujui",
    publishedAsNews: true,
    organizer: "Ikatan Pencak Silat Indonesia",
    location: "GOR Universitas Indonesia",
    skpiPoints: 35,
    filesCount: 1,
  },
  {
    id: 4,
    student: "Wayan Gede Aditya",
    nim: "2308511012",
    prodi: "Fisika",
    title: "Juara 1 Lomba Inovasi Energi Terbarukan",
    event: "National Renewable Energy Competition 2026",
    rank: "Juara 1",
    category: "Teknologi dan Inovasi",
    level: "Nasional",
    date: "28 Agu 2026",
    document: "sertifikat-inovasi-energi.pdf",
    photo:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85",
    description:
      "Inovasi prototipe sel surya berbasis material organik ramah lingkungan karya mahasiswa Fisika.",
    quote:
      "Riset laboratorium fisika dapat ditransformasikan menjadi produk inovasi terbarukan.",
    status: "Disetujui",
    publishedAsNews: false,
    organizer: "Kementerian ESDM & ITB",
    location: "Bandung",
    skpiPoints: 35,
    filesCount: 1,
  },
  {
    id: 5,
    student: "Salomon",
    nim: "2308561001",
    prodi: "Informatika",
    title: "Finalis Program Kreativitas Mahasiswa",
    event: "Pekan Ilmiah Mahasiswa Universitas Udayana 2026",
    rank: "Finalis Terbaik",
    category: "Akademik dan Ilmiah",
    level: "Universitas",
    date: "10 Sep 2026",
    document: "sertifikat-pkm-udayana.pdf",
    photo:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85",
    description:
      "Proposal PKM-Karsa Cipta tentang sistem deteksi dini hama pertanian berbasis Computer Vision.",
    quote:
      "Melalui bimbingan dosen, ide inovasi pertanian cerdas ini dapat diwujudkan dalam prototipe nyata.",
    status: "Disetujui",
    organizer: "Universitas Udayana",
    location: "Kampus Bukit Jimbaran",
    skpiPoints: 20,
    filesCount: 1,
  },
  {
    id: 6,
    student: "Salomon",
    nim: "2308561001",
    prodi: "Informatika",
    title: "Juara 1 Hackathon Udayana",
    event: "Udayana TechFest Hackathon 2026",
    rank: "Juara 1",
    category: "Teknologi dan Inovasi",
    level: "Universitas",
    date: "18 Agu 2026",
    document: "sertifikat-hackathon-unud.pdf",
    photo:
      "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=85",
    description:
      "Membangun aplikasi layanan kampus terintegrasi dalam waktu 24 jam bersama tim pengembang.",
    quote:
      "Kerja keras sprint coding 24 jam membuahkan hasil terbaik bagi kemajuan digital kampus.",
    status: "Disetujui",
    organizer: "Himpunan Mahasiswa Informatika UNUD",
    location: "Kampus Sudirman",
    skpiPoints: 25,
    filesCount: 1,
  },
  {
    id: 7,
    student: "Salomon",
    nim: "2308561001",
    prodi: "Informatika",
    title: "Medali Perak ONMIPA",
    event: "Olimpiade Nasional Matematika dan IPA Wilayah VIII",
    rank: "Medali Perak",
    category: "Akademik dan Ilmiah",
    level: "Nasional",
    date: "22 Mei 2026",
    document: "sertifikat-onmipa-perak.pdf",
    photo:
      "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=1200&q=85",
    description:
      "Meraih medali perak pada kompetisi penalaran ilmiah dan pemecahan masalah algoritma sains.",
    quote:
      "Prestasi ini membuka wawasan lebih luas akan aplikasi komputasi dalam ilmu pengetahuan dasar.",
    status: "Disetujui",
    organizer: "LLDIKTI Wilayah VIII & Kemendikbud",
    location: "Denpasar",
    skpiPoints: 35,
    filesCount: 1,
  },
]

export const defaultStudentProfile: StudentProfile = {
  name: "Salomon",
  nim: "2308561001",
  prodi: "Informatika",
  angkatan: "2023",
  email: "salomon@student.unud.ac.id",
  phone: "0812-3456-7890",
  verifiedCount: 5,
  totalPoints: 125,
}

export const mockStudentsList: StudentListItem[] = [
  {
    id: 1,
    nim: "2308561001",
    name: "Salomon",
    prodi: "Informatika",
    angkatan: "2023",
    achievementCount: 5,
    totalSkpi: 125,
    status: "Aktif",
  },
  {
    id: 2,
    nim: "2308561024",
    name: "Ni Made Ayu Lestari",
    prodi: "Matematika",
    angkatan: "2023",
    achievementCount: 4,
    totalSkpi: 110,
    status: "Aktif",
  },
  {
    id: 3,
    nim: "2208551045",
    name: "Kadek Dwi Maharani",
    prodi: "Kimia",
    angkatan: "2022",
    achievementCount: 6,
    totalSkpi: 140,
    status: "Aktif",
  },
  {
    id: 4,
    nim: "2308511012",
    name: "Wayan Gede Aditya",
    prodi: "Fisika",
    angkatan: "2023",
    achievementCount: 3,
    totalSkpi: 85,
    status: "Aktif",
  },
  {
    id: 5,
    nim: "2208521008",
    name: "Komang Ayu Sri Wahyuni",
    prodi: "Biologi",
    angkatan: "2022",
    achievementCount: 2,
    totalSkpi: 60,
    status: "Aktif",
  },
  {
    id: 6,
    nim: "2108531030",
    name: "Ketut Bagus Dharmawan",
    prodi: "Farmasi",
    angkatan: "2021",
    achievementCount: 5,
    totalSkpi: 130,
    status: "Aktif",
  },
]

export const initialCompetitionSubmissions: CompetitionSubmissionItem[] = [
  {
    id: "SUBM-2026-001",
    submitterName: "Ketut Arya Wiguna",
    submitterEmail: "aryawiguna@student.unud.ac.id",
    submitterOrigin: "Mahasiswa Unud",
    institutionName: "Himpunan Mahasiswa Informatika FMIPA Unud",
    title: "Hackathon Nasional AI & Smart City 2026",
    description:
      "Kompetisi pengembangan solusi cerdas berbasis Artificial Intelligence dan IoT untuk efisiensi perkotaan, didukung oleh Kementerian Komunikasi dan Digital.",
    category: "Akademik",
    deadline: "2026-11-15T23:59",
    officialLink: "https://hackathon-ai2026.id",
    requirements:
      "Mahasiswa aktif S1/D3/D4 seluruh Indonesia. Tim beranggotakan 2-4 orang dengan menyertakan proposal ide inovasi dan link prototipe/GitHub.",
    createdAt: "2026-10-18T10:30:00",
    status: "pending",
  },
  {
    id: "SUBM-2026-002",
    submitterName: "Dra. Ni Putu Suartini, M.Sc.",
    submitterEmail: "suartini@unud.ac.id",
    submitterOrigin: "Organisasi Kampus",
    institutionName: "Unit Pengelola Merdeka Belajar FMIPA",
    title: "Olimpiade Sains Terapan Nasional 2026",
    description:
      "Ajang uji kecakapan sains eksperimental dan analisis komputasi kimia-fisika-biologi tingkat mahasiswa nasional.",
    category: "Akademik",
    deadline: "2026-11-20T17:00",
    officialLink: "https://olimpiadesainsnasional.kemdikbud.go.id",
    requirements:
      "Terbuka bagi mahasiswa FMIPA se-Indonesia. Pendaftaran melalui rekomendasi fakultas.",
    createdAt: "2026-10-15T14:10:00",
    status: "approved",
    reviewedAt: "2026-10-16T09:00:00",
  },
  {
    id: "SUBM-2026-003",
    submitterName: "Budi Santoso",
    submitterEmail: "budi.organizer@gmail.com",
    submitterOrigin: "Penyelenggara Eksternal",
    institutionName: "Kreasi Media Muda Organizer",
    title: "Turnamen Gaming Mobile E-Sport Antar Kampus",
    description:
      "Turnamen eksibisi game mobile antar universitas se-Bali dan Jawa Timur.",
    category: "Non-akademik",
    deadline: "2026-10-30T20:00",
    officialLink: "https://instagram.com/kreasimediamuda",
    requirements: "Pendaftaran per tim 5 orang.",
    createdAt: "2026-10-12T08:20:00",
    status: "rejected",
    rejectionReason:
      "Informasi lomba belum melampirkan izin kegiatan resmi universitas atau kredibilitas penyelenggara yang terverifikasi.",
    reviewedAt: "2026-10-13T11:45:00",
  },
]
