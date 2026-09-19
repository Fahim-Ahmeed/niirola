import 'dotenv/config';
import mongoose from 'mongoose';

import { District, UrbanLocality } from '../models';

/* -------------------------------------------------------------------------- */
/*                              Configuration                                 */
/* -------------------------------------------------------------------------- */

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI is not defined');
}

/* -------------------------------------------------------------------------- */
/*                                  Types                                     */
/* -------------------------------------------------------------------------- */

type PaurashavaClass = 'A' | 'B' | 'C';

interface PaurashavaSeedRecord {
  name: string;
  district: string;
  division: string;
  paurashavaClass: PaurashavaClass;
}

interface DistrictDocument {
  _id: mongoose.Types.ObjectId;
  name: string;
  code?: string;
  division: mongoose.Types.ObjectId;
}

interface ExistingPaurashavaDocument {
  _id: mongoose.Types.ObjectId;
  district: mongoose.Types.ObjectId;
  name: string;
  code: string;
  type: 'PAURASHAVA';
  paurashavaClass: PaurashavaClass | null;
  isActive: boolean;
}

interface PaurashavaAggregationResult {
  _id: unknown;
  count: number;
}

/* -------------------------------------------------------------------------- */
/*                           Name Normalization                               */
/* -------------------------------------------------------------------------- */

const normalizeName = (value: string) =>
  value.trim().toLowerCase().replace(/[’‘`]/g, "'").replace(/[-–—]/g, ' ').replace(/\s+/g, ' ');

const DISTRICT_ALIASES: Record<string, string> = {
  গোপালগঞ্জ: 'gopalganj',
  গাজীপুর: 'gazipur',
  রাজবাড়ী: 'rajbari',
  নারায়ণগঞ্জ: 'narayanganj',
  ফরিদপুর: 'faridpur',
  নরসিংদী: 'narsingdi',
  ঢাকা: 'dhaka',
  কিশোরগঞ্জ: 'kishoreganj',
  টাঙ্গাইল: 'tangail',
  মুন্সীগঞ্জ: 'munshiganj',
  মানিকগঞ্জ: 'manikganj',
  মাদারীপুর: 'madaripur',
  শরীয়তপুর: 'shariatpur',

  ময়মনসিংহ: 'mymensingh',
  জামালপুর: 'jamalpur',
  শেরপুর: 'sherpur',

  নেত্রকোনা: 'netrakona',
  নেত্রকোণা: 'netrakona',

  কুমিল্লা: 'cumilla',
  চাঁদপুর: 'chandpur',
  নোয়াখালী: 'noakhali',
  লক্ষ্মীপুর: 'lakshmipur',
  ফেনী: 'feni',
  চট্টগ্রাম: 'chattogram',
  কক্সবাজার: "cox's bazar",
  ব্রাহ্মণবাড়িয়া: 'brahmanbaria',
  ব্রাহ্মণবাড়ীয়া: 'brahmanbaria',
  রাঙ্গামাটি: 'rangamati',
  বান্দরবান: 'bandarban',
  খাগড়াছড়ি: 'khagrachhari',

  বগুড়া: 'bogura',
  পাবনা: 'pabna',
  চাঁপাইনবাবগঞ্জ: 'chapainababganj',
  সিরাজগঞ্জ: 'sirajganj',
  জয়পুরহাট: 'joypurhat',
  নাটোর: 'natore',
  নওগাঁ: 'naogaon',
  রাজশাহী: 'rajshahi',

  গাইবান্ধা: 'gaibandha',
  দিনাজপুর: 'dinajpur',
  ঠাকুরগাঁও: 'thakurgaon',
  নীলফামারী: 'nilphamari',
  কুড়িগ্রাম: 'kurigram',
  পঞ্চগড়: 'panchagarh',
  লালমনিরহাট: 'lalmonirhat',
  রংপুর: 'rangpur',

  খুলনা: 'khulna',
  যশোর: 'jashore',
  ঝিনাইদহ: 'jhenaidah',
  চুয়াডাঙ্গা: 'chuadanga',
  চুয়াডাঙ্গা: 'chuadanga',
  সাতক্ষীরা: 'satkhira',
  কুষ্টিয়া: 'kushtia',
  মাগুরা: 'magura',
  বাগেরহাট: 'bagerhat',
  নড়াইল: 'narail',
  মেহেরপুর: 'meherpur',

  বরিশাল: 'barishal',
  পিরোজপুর: 'pirojpur',
  ঝালকাঠি: 'jhalokati',
  বরগুনা: 'barguna',
  পটুয়াখালী: 'patuakhali',
  ভোলা: 'bhola',

  হবিগঞ্জ: 'habiganj',
  মৌলভীবাজার: 'moulvibazar',
  সুনামগঞ্জ: 'sunamganj',
  সিলেট: 'sylhet',
};
const DISTRICT_ALIAS_MAP = new Map(
  Object.entries(DISTRICT_ALIASES).map(([name, canonical]) => [normalizeName(name), canonical]),
);

const normalizeDistrictName = (value: string) => {
  const normalized = normalizeName(value);

  return DISTRICT_ALIAS_MAP.get(normalized) ?? normalized;
};

/* -------------------------------------------------------------------------- */
/*                           Paurashava Dataset                               */
/* -------------------------------------------------------------------------- */

const PAURASHAVA_DATA: PaurashavaSeedRecord[] = [
  /* ------------------------------------------------------------------------ */
  /* A-Class — Dhaka                                                         */
  /* ------------------------------------------------------------------------ */

  {
    name: 'Gopalganj',
    district: 'গোপালগঞ্জ',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Tungipara',
    district: 'গোপালগঞ্জ',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Kotalipara',
    district: 'গোপালগঞ্জ',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Kaliakair',
    district: 'গাজীপুর',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Sreepur',
    district: 'গাজীপুর',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Rajbari',
    district: 'রাজবাড়ী',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Goalanda',
    district: 'রাজবাড়ী',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Tarabo',
    district: 'নারায়ণগঞ্জ',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Faridpur',
    district: 'ফরিদপুর',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Bhanga',
    district: 'ফরিদপুর',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Boalmari',
    district: 'ফরিদপুর',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Narsingdi',
    district: 'নরসিংদী',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Madhabdi',
    district: 'নরসিংদী',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Ghorashal',
    district: 'নরসিংদী',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Savar',
    district: 'ঢাকা',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Dohar',
    district: 'ঢাকা',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Dhamrai',
    district: 'ঢাকা',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Kishoreganj',
    district: 'কিশোরগঞ্জ',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Bhairab',
    district: 'কিশোরগঞ্জ',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Tangail',
    district: 'টাঙ্গাইল',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Ghatail',
    district: 'টাঙ্গাইল',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Sakhipur',
    district: 'টাঙ্গাইল',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Madhupur',
    district: 'টাঙ্গাইল',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Gopalpur',
    district: 'টাঙ্গাইল',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Mirzapur',
    district: 'টাঙ্গাইল',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Pangsha',
    district: 'রাজবাড়ী',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Munshiganj',
    district: 'মুন্সীগঞ্জ',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Mirkadim',
    district: 'মুন্সীগঞ্জ',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Manikganj',
    district: 'মানিকগঞ্জ',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Madaripur',
    district: 'মাদারীপুর',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Shibchar',
    district: 'মাদারীপুর',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Kalkini',
    district: 'মাদারীপুর',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Shariatpur',
    district: 'শরীয়তপুর',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Damudya',
    district: 'শরীয়তপুর',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },
  {
    name: 'Zajira',
    district: 'শরীয়তপুর',
    division: 'Dhaka',
    paurashavaClass: 'A',
  },

  /* ------------------------------------------------------------------------ */
  /* A-Class — Mymensingh                                                    */
  /* ------------------------------------------------------------------------ */

  {
    name: 'Gafargaon',
    district: 'ময়মনসিংহ',
    division: 'Mymensingh',
    paurashavaClass: 'A',
  },
  {
    name: 'Trishal',
    district: 'ময়মনসিংহ',
    division: 'Mymensingh',
    paurashavaClass: 'A',
  },
  {
    name: 'Muktagachha',
    district: 'ময়মনসিংহ',
    division: 'Mymensingh',
    paurashavaClass: 'A',
  },
  {
    name: 'Ishwarganj',
    district: 'ময়মনসিংহ',
    division: 'Mymensingh',
    paurashavaClass: 'A',
  },
  {
    name: 'Bhaluka',
    district: 'ময়মনসিংহ',
    division: 'Mymensingh',
    paurashavaClass: 'A',
  },
  {
    name: 'Gouripur',
    district: 'ময়মনসিংহ',
    division: 'Mymensingh',
    paurashavaClass: 'A',
  },
  {
    name: 'Phulpur',
    district: 'ময়মনসিংহ',
    division: 'Mymensingh',
    paurashavaClass: 'A',
  },
  {
    name: 'Nandail',
    district: 'ময়মনসিংহ',
    division: 'Mymensingh',
    paurashavaClass: 'A',
  },
  {
    name: 'Phulbaria',
    district: 'ময়মনসিংহ',
    division: 'Mymensingh',
    paurashavaClass: 'A',
  },
  {
    name: 'Jamalpur',
    district: 'জামালপুর',
    division: 'Mymensingh',
    paurashavaClass: 'A',
  },
  {
    name: 'Melandaha',
    district: 'জামালপুর',
    division: 'Mymensingh',
    paurashavaClass: 'A',
  },
  {
    name: 'Madarganj',
    district: 'জামালপুর',
    division: 'Mymensingh',
    paurashavaClass: 'A',
  },
  {
    name: 'Islampur',
    district: 'জামালপুর',
    division: 'Mymensingh',
    paurashavaClass: 'A',
  },
  {
    name: 'Sarishabari',
    district: 'জামালপুর',
    division: 'Mymensingh',
    paurashavaClass: 'A',
  },
  {
    name: 'Sherpur',
    district: 'শেরপুর',
    division: 'Mymensingh',
    paurashavaClass: 'A',
  },
  {
    name: 'Netrokona',
    district: 'নেত্রকোনা',
    division: 'Mymensingh',
    paurashavaClass: 'A',
  },
  {
    name: 'Mohanগঞ্জ',
    district: 'নেত্রকোনা',
    division: 'Mymensingh',
    paurashavaClass: 'A',
  },

  /* ------------------------------------------------------------------------ */
  /* A-Class — Chattogram                                                    */
  /* ------------------------------------------------------------------------ */

  {
    name: 'Laksham',
    district: 'কুমিল্লা',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Chauddagram',
    district: 'কুমিল্লা',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Nangalkot',
    district: 'কুমিল্লা',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Barura',
    district: 'কুমিল্লা',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Chandpur',
    district: 'চাঁদপুর',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Hajiganj',
    district: 'চাঁদপুর',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Shahrasti',
    district: 'চাঁদপুর',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Kachua',
    district: 'চাঁদপুর',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Chengarchar',
    district: 'চাঁদপুর',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Matlab',
    district: 'চাঁদপুর',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Faridganj',
    district: 'চাঁদপুর',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Noakhali',
    district: 'নোয়াখালী',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Chowmuhani',
    district: 'নোয়াখালী',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Chatkhil',
    district: 'নোয়াখালী',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Basurhat',
    district: 'নোয়াখালী',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Sonaimuri',
    district: 'নোয়াখালী',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Senbagh',
    district: 'নোয়াখালী',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Lakshmipur',
    district: 'লক্ষ্মীপুর',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Ramganj',
    district: 'লক্ষ্মীপুর',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Raipur',
    district: 'লক্ষ্মীপুর',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Feni',
    district: 'ফেনী',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Daganbhuiyan',
    district: 'ফেনী',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Sonagazi',
    district: 'ফেনী',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Chhagalnaiya',
    district: 'ফেনী',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Patiya',
    district: 'চট্টগ্রাম',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Baraiyarhat',
    district: 'চট্টগ্রাম',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Sitakunda',
    district: 'চট্টগ্রাম',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Satkania',
    district: 'চট্টগ্রাম',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Banshkhali',
    district: 'চট্টগ্রাম',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Chandanaish',
    district: 'চট্টগ্রাম',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Hathazari',
    district: 'চট্টগ্রাম',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Raozan',
    district: 'চট্টগ্রাম',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Mirsarai',
    district: 'চট্টগ্রাম',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: "Cox's Bazar",
    district: 'কক্সবাজার',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Chakaria',
    district: 'কক্সবাজার',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Teknaf',
    district: 'কক্সবাজার',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Maheshkhali',
    district: 'কক্সবাজার',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Brahmanbaria',
    district: 'ব্রাহ্মণবাড়িয়া',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Nabinagar',
    district: 'ব্রাহ্মণবাড়িয়া',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Akhaura',
    district: 'ব্রাহ্মণবাড়িয়া',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Rangamati',
    district: 'রাঙ্গামাটি',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Bandarban',
    district: 'বান্দরবান',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },
  {
    name: 'Khagrachhari',
    district: 'খাগড়াছড়ি',
    division: 'Chattogram',
    paurashavaClass: 'A',
  },

  /* ------------------------------------------------------------------------ */
  /* A-Class — Rajshahi                                                      */
  /* ------------------------------------------------------------------------ */

  {
    name: 'Bogura',
    district: 'বগুড়া',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Sherpur',
    district: 'বগুড়া',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Nandigram',
    district: 'বগুড়া',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Dupchanchia',
    district: 'বগুড়া',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Santahar',
    district: 'বগুড়া',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Pabna',
    district: 'পাবনা',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Ishwardi',
    district: 'পাবনা',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Bera',
    district: 'পাবনা',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Sujanagar',
    district: 'পাবনা',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Santhia',
    district: 'পাবনা',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Faridpur',
    district: 'পাবনা',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Bhangura',
    district: 'পাবনা',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Chatmohar',
    district: 'পাবনা',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Chapainawabganj',
    district: 'চাঁপাইনবাবগঞ্জ',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Shibganj',
    district: 'চাঁপাইনবাবগঞ্জ',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Rohanpur',
    district: 'চাঁপাইনবাবগঞ্জ',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Sirajganj',
    district: 'সিরাজগঞ্জ',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Shahjadpur',
    district: 'সিরাজগঞ্জ',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Ullapara',
    district: 'সিরাজগঞ্জ',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Belkuchi',
    district: 'সিরাজগঞ্জ',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Joypurhat',
    district: 'জয়পুরহাট',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Panchbibi',
    district: 'জয়পুরহাট',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Akkelpur',
    district: 'জয়পুরহাট',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Kalai',
    district: 'জয়পুরহাট',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Natore',
    district: 'নাটোর',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Gurudaspur',
    district: 'নাটোর',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Singra',
    district: 'নাটোর',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Bonpara',
    district: 'নাটোর',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Baraigram',
    district: 'নাটোর',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Naogaon',
    district: 'নওগাঁ',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Nazipur',
    district: 'নওগাঁ',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Godagari',
    district: 'রাজশাহী',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Taherpur',
    district: 'রাজশাহী',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Naohata',
    district: 'রাজশাহী',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Kakanhat',
    district: 'রাজশাহী',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Bagha',
    district: 'রাজশাহী',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Charghat',
    district: 'রাজশাহী',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },
  {
    name: 'Bhabaniganj',
    district: 'রাজশাহী',
    division: 'Rajshahi',
    paurashavaClass: 'A',
  },

  /* ------------------------------------------------------------------------ */
  /* A-Class — Rangpur                                                       */
  /* ------------------------------------------------------------------------ */

  {
    name: 'Gaibandha',
    district: 'গাইবান্ধা',
    division: 'Rangpur',
    paurashavaClass: 'A',
  },
  {
    name: 'Gobindaganj',
    district: 'গাইবান্ধা',
    division: 'Rangpur',
    paurashavaClass: 'A',
  },
  {
    name: 'Dinajpur',
    district: 'দিনাজপুর',
    division: 'Rangpur',
    paurashavaClass: 'A',
  },
  {
    name: 'Setabganj',
    district: 'দিনাজপুর',
    division: 'Rangpur',
    paurashavaClass: 'A',
  },
  {
    name: 'Birampur',
    district: 'দিনাজপুর',
    division: 'Rangpur',
    paurashavaClass: 'A',
  },
  {
    name: 'Parbatipur',
    district: 'দিনাজপুর',
    division: 'Rangpur',
    paurashavaClass: 'A',
  },
  {
    name: 'Phulbari',
    district: 'দিনাজপুর',
    division: 'Rangpur',
    paurashavaClass: 'A',
  },
  {
    name: 'Thakurgaon',
    district: 'ঠাকুরগাঁও',
    division: 'Rangpur',
    paurashavaClass: 'A',
  },
  {
    name: 'Pirganj',
    district: 'ঠাকুরগাঁও',
    division: 'Rangpur',
    paurashavaClass: 'A',
  },
  {
    name: 'Nilphamari',
    district: 'নীলফামারী',
    division: 'Rangpur',
    paurashavaClass: 'A',
  },
  {
    name: 'Saidpur',
    district: 'নীলফামারী',
    division: 'Rangpur',
    paurashavaClass: 'A',
  },
  {
    name: 'Jaldhaka',
    district: 'নীলফামারী',
    division: 'Rangpur',
    paurashavaClass: 'A',
  },
  {
    name: 'Kurigram',
    district: 'কুড়িগ্রাম',
    division: 'Rangpur',
    paurashavaClass: 'A',
  },
  {
    name: 'Nageshwari',
    district: 'কুড়িগ্রাম',
    division: 'Rangpur',
    paurashavaClass: 'A',
  },
  {
    name: 'Ulipur',
    district: 'কুড়িগ্রাম',
    division: 'Rangpur',
    paurashavaClass: 'A',
  },
  {
    name: 'Panchagarh',
    district: 'পঞ্চগড়',
    division: 'Rangpur',
    paurashavaClass: 'A',
  },
  {
    name: 'Lalmonirhat',
    district: 'লালমনিরহাট',
    division: 'Rangpur',
    paurashavaClass: 'A',
  },
  {
    name: 'Patgram',
    district: 'লালমনিরহাট',
    division: 'Rangpur',
    paurashavaClass: 'A',
  },

  /* ------------------------------------------------------------------------ */
  /* A-Class — Khulna                                                        */
  /* ------------------------------------------------------------------------ */

  {
    name: 'Paikgachha',
    district: 'খুলনা',
    division: 'Khulna',
    paurashavaClass: 'A',
  },
  {
    name: 'Jashore',
    district: 'যশোর',
    division: 'Khulna',
    paurashavaClass: 'A',
  },
  {
    name: 'Noapara',
    district: 'যশোর',
    division: 'Khulna',
    paurashavaClass: 'A',
  },
  {
    name: 'Keshabpur',
    district: 'যশোর',
    division: 'Khulna',
    paurashavaClass: 'A',
  },
  {
    name: 'Benapole',
    district: 'যশোর',
    division: 'Khulna',
    paurashavaClass: 'A',
  },
  {
    name: 'Manirampur',
    district: 'যশোর',
    division: 'Khulna',
    paurashavaClass: 'A',
  },
  {
    name: 'Jhenaidah',
    district: 'ঝিনাইদহ',
    division: 'Khulna',
    paurashavaClass: 'A',
  },
  {
    name: 'Kotchandpur',
    district: 'ঝিনাইদহ',
    division: 'Khulna',
    paurashavaClass: 'A',
  },
  {
    name: 'Maheshpur',
    district: 'ঝিনাইদহ',
    division: 'Khulna',
    paurashavaClass: 'A',
  },
  {
    name: 'Kaliganj',
    district: 'ঝিনাইদহ',
    division: 'Khulna',
    paurashavaClass: 'A',
  },
  {
    name: 'Shailkupa',
    district: 'ঝিনাইদহ',
    division: 'Khulna',
    paurashavaClass: 'A',
  },
  {
    name: 'Chuadanga',
    district: 'চুয়াডাঙ্গা',
    division: 'Khulna',
    paurashavaClass: 'A',
  },
  {
    name: 'Alamdanga',
    district: 'চুয়াডাঙ্গা',
    division: 'Khulna',
    paurashavaClass: 'A',
  },
  {
    name: 'Satkhira',
    district: 'সাতক্ষীরা',
    division: 'Khulna',
    paurashavaClass: 'A',
  },
  {
    name: 'Kushtia',
    district: 'কুষ্টিয়া',
    division: 'Khulna',
    paurashavaClass: 'A',
  },
  {
    name: 'Kumarkhali',
    district: 'কুষ্টিয়া',
    division: 'Khulna',
    paurashavaClass: 'A',
  },
  {
    name: 'Magura',
    district: 'মাগুরা',
    division: 'Khulna',
    paurashavaClass: 'A',
  },
  {
    name: 'Bagerhat',
    district: 'বাগেরহাট',
    division: 'Khulna',
    paurashavaClass: 'A',
  },
  {
    name: 'Monglaport',
    district: 'বাগেরহাট',
    division: 'Khulna',
    paurashavaClass: 'A',
  },
  {
    name: 'Morelganj',
    district: 'বাগেরহাট',
    division: 'Khulna',
    paurashavaClass: 'A',
  },
  {
    name: 'Narail',
    district: 'নড়াইল',
    division: 'Khulna',
    paurashavaClass: 'A',
  },
  {
    name: 'Meherpur',
    district: 'মেহেরপুর',
    division: 'Khulna',
    paurashavaClass: 'A',
  },

  /* ------------------------------------------------------------------------ */
  /* A-Class — Barishal                                                      */
  /* ------------------------------------------------------------------------ */

  {
    name: 'Pirojpur',
    district: 'পিরোজপুর',
    division: 'Barishal',
    paurashavaClass: 'A',
  },
  {
    name: 'Mathbaria',
    district: 'পিরোজপুর',
    division: 'Barishal',
    paurashavaClass: 'A',
  },
  {
    name: 'Swarupkathi',
    district: 'পিরোজপুর',
    division: 'Barishal',
    paurashavaClass: 'A',
  },
  {
    name: 'Jhalokathi',
    district: 'ঝালকাঠি',
    division: 'Barishal',
    paurashavaClass: 'A',
  },
  {
    name: 'Barguna',
    district: 'বরগুনা',
    division: 'Barishal',
    paurashavaClass: 'A',
  },
  {
    name: 'Amtali',
    district: 'বরগুনা',
    division: 'Barishal',
    paurashavaClass: 'A',
  },
  {
    name: 'Patharghata',
    district: 'বরগুনা',
    division: 'Barishal',
    paurashavaClass: 'A',
  },
  {
    name: 'Betagi',
    district: 'বরগুনা',
    division: 'Barishal',
    paurashavaClass: 'A',
  },
  {
    name: 'Patuakhali',
    district: 'পটুয়াখালী',
    division: 'Barishal',
    paurashavaClass: 'A',
  },
  {
    name: 'Galachipa',
    district: 'পটুয়াখালী',
    division: 'Barishal',
    paurashavaClass: 'A',
  },
  {
    name: 'Kalapara',
    district: 'পটুয়াখালী',
    division: 'Barishal',
    paurashavaClass: 'A',
  },
  {
    name: 'Bauphal',
    district: 'পটুয়াখালী',
    division: 'Barishal',
    paurashavaClass: 'A',
  },
  {
    name: 'Bhola',
    district: 'ভোলা',
    division: 'Barishal',
    paurashavaClass: 'A',
  },
  {
    name: 'Lalmohan',
    district: 'ভোলা',
    division: 'Barishal',
    paurashavaClass: 'A',
  },
  {
    name: 'Char Fasson',
    district: 'ভোলা',
    division: 'Barishal',
    paurashavaClass: 'A',
  },
  {
    name: 'Borhanuddin',
    district: 'ভোলা',
    division: 'Barishal',
    paurashavaClass: 'A',
  },
  {
    name: 'Gournadi',
    district: 'বরিশাল',
    division: 'Barishal',
    paurashavaClass: 'A',
  },
  {
    name: 'Muladi',
    district: 'বরিশাল',
    division: 'Barishal',
    paurashavaClass: 'A',
  },
  {
    name: 'Bakerganj',
    district: 'বরিশাল',
    division: 'Barishal',
    paurashavaClass: 'A',
  },

  /* ------------------------------------------------------------------------ */
  /* A-Class — Sylhet                                                        */
  /* ------------------------------------------------------------------------ */

  {
    name: 'Habiganj',
    district: 'হবিগঞ্জ',
    division: 'Sylhet',
    paurashavaClass: 'A',
  },
  {
    name: 'Madhabpur',
    district: 'হবিগঞ্জ',
    division: 'Sylhet',
    paurashavaClass: 'A',
  },
  {
    name: 'Shayestaganj',
    district: 'হবিগঞ্জ',
    division: 'Sylhet',
    paurashavaClass: 'A',
  },
  {
    name: 'Nabiganj',
    district: 'হবিগঞ্জ',
    division: 'Sylhet',
    paurashavaClass: 'A',
  },
  {
    name: 'Chunarughat',
    district: 'হবিগঞ্জ',
    division: 'Sylhet',
    paurashavaClass: 'A',
  },
  {
    name: 'Moulvibazar',
    district: 'মৌলভীবাজার',
    division: 'Sylhet',
    paurashavaClass: 'A',
  },
  {
    name: 'Sreemangal',
    district: 'মৌলভীবাজার',
    division: 'Sylhet',
    paurashavaClass: 'A',
  },
  {
    name: 'Kulaura',
    district: 'মৌলভীবাজার',
    division: 'Sylhet',
    paurashavaClass: 'A',
  },
  {
    name: 'Sunamganj',
    district: 'সুনামগঞ্জ',
    division: 'Sylhet',
    paurashavaClass: 'A',
  },
  {
    name: 'Chhatak',
    district: 'সুনামগঞ্জ',
    division: 'Sylhet',
    paurashavaClass: 'A',
  },
  {
    name: 'Jagannathpur',
    district: 'সুনামগঞ্জ',
    division: 'Sylhet',
    paurashavaClass: 'A',
  },
  {
    name: 'Golapganj',
    district: 'সিলেট',
    division: 'Sylhet',
    paurashavaClass: 'A',
  },
  {
    name: 'Beanibazar',
    district: 'সিলেট',
    division: 'Sylhet',
    paurashavaClass: 'A',
  },

  /* ------------------------------------------------------------------------ */
  /* B-Class — Dhaka                                                         */
  /* ------------------------------------------------------------------------ */

  {
    name: 'Madhukhali',
    district: 'ফরিদপুর',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Alfadanga',
    district: 'ফরিদপুর',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Nagarkanda',
    district: 'ফরিদপুর',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Muksudpur',
    district: 'গোপালগঞ্জ',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Rajoir',
    district: 'মাদারীপুর',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Naria',
    district: 'শরীয়তপুর',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Bhedarganj',
    district: 'শরীয়তপুর',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Singair',
    district: 'মানিকগঞ্জ',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Bajitpur',
    district: 'কিশোরগঞ্জ',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Karimganj',
    district: 'কিশোরগঞ্জ',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Kuliarchar',
    district: 'কিশোরগঞ্জ',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Hossainpur',
    district: 'কিশোরগঞ্জ',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Katiadi',
    district: 'কিশোরগঞ্জ',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Bhuapur',
    district: 'টাঙ্গাইল',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Dhanbari',
    district: 'টাঙ্গাইল',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Kalihati',
    district: 'টাঙ্গাইল',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Basail',
    district: 'টাঙ্গাইল',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Elenga',
    district: 'টাঙ্গাইল',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Monohardi',
    district: 'নরসিংদী',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Raipura',
    district: 'নরসিংদী',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Sonargaon',
    district: 'নারায়ণগঞ্জ',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Kanchan',
    district: 'নারায়ণগঞ্জ',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Araihazar',
    district: 'নারায়ণগঞ্জ',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Gopaldi',
    district: 'নারায়ণগঞ্জ',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },
  {
    name: 'Kaliganj',
    district: 'গাজীপুর',
    division: 'Dhaka',
    paurashavaClass: 'B',
  },

  /* ------------------------------------------------------------------------ */
  /* B-Class — Mymensingh                                                    */
  /* ------------------------------------------------------------------------ */

  {
    name: 'Dewanganj',
    district: 'জামালপুর',
    division: 'Mymensingh',
    paurashavaClass: 'B',
  },
  {
    name: 'Haluaghat',
    district: 'ময়মনসিংহ',
    division: 'Mymensingh',
    paurashavaClass: 'B',
  },
  {
    name: 'Durgapur',
    district: 'নেত্রকোনা',
    division: 'Mymensingh',
    paurashavaClass: 'B',
  },
  {
    name: 'Madan',
    district: 'নেত্রকোনা',
    division: 'Mymensingh',
    paurashavaClass: 'B',
  },
  {
    name: 'Kendua',
    district: 'নেত্রকোনা',
    division: 'Mymensingh',
    paurashavaClass: 'B',
  },
  {
    name: 'Nalitabari',
    district: 'শেরপুর',
    division: 'Mymensingh',
    paurashavaClass: 'B',
  },
  {
    name: 'Nakla',
    district: 'শেরপুর',
    division: 'Mymensingh',
    paurashavaClass: 'B',
  },

  /* ------------------------------------------------------------------------ */
  /* B-Class — Chattogram                                                    */
  /* ------------------------------------------------------------------------ */

  {
    name: 'Rangunia',
    district: 'চট্টগ্রাম',
    division: 'Chattogram',
    paurashavaClass: 'B',
  },
  {
    name: 'Sandwip',
    district: 'চট্টগ্রাম',
    division: 'Chattogram',
    paurashavaClass: 'B',
  },
  {
    name: 'Fatikchhari',
    district: 'চট্টগ্রাম',
    division: 'Chattogram',
    paurashavaClass: 'B',
  },
  {
    name: 'Boalkhali',
    district: 'চট্টগ্রাম',
    division: 'Chattogram',
    paurashavaClass: 'B',
  },
  {
    name: 'Kasba',
    district: 'ব্রাহ্মণবাড়িয়া',
    division: 'Chattogram',
    paurashavaClass: 'B',
  },
  {
    name: 'Bancharampur',
    district: 'ব্রাহ্মণবাড়িয়া',
    division: 'Chattogram',
    paurashavaClass: 'B',
  },
  {
    name: 'Kabirhat',
    district: 'নোয়াখালী',
    division: 'Chattogram',
    paurashavaClass: 'B',
  },
  {
    name: 'Ramgati',
    district: 'লক্ষ্মীপুর',
    division: 'Chattogram',
    paurashavaClass: 'B',
  },
  {
    name: 'Parshuram',
    district: 'ফেনী',
    division: 'Chattogram',
    paurashavaClass: 'B',
  },
  {
    name: 'Daudkandi',
    district: 'কুমিল্লা',
    division: 'Chattogram',
    paurashavaClass: 'B',
  },
  {
    name: 'Chandina',
    district: 'কুমিল্লা',
    division: 'Chattogram',
    paurashavaClass: 'B',
  },
  {
    name: 'Debidwar',
    district: 'কুমিল্লা',
    division: 'Chattogram',
    paurashavaClass: 'B',
  },
  {
    name: 'Homna',
    district: 'কুমিল্লা',
    division: 'Chattogram',
    paurashavaClass: 'B',
  },
  {
    name: 'Lama',
    district: 'বান্দরবান',
    division: 'Chattogram',
    paurashavaClass: 'B',
  },
  {
    name: 'Ramgarh',
    district: 'খাগড়াছড়ি',
    division: 'Chattogram',
    paurashavaClass: 'B',
  },
  {
    name: 'Matiranga',
    district: 'খাগড়াছড়ি',
    division: 'Chattogram',
    paurashavaClass: 'B',
  },

  /* ------------------------------------------------------------------------ */
  /* B-Class — Rajshahi                                                      */
  /* ------------------------------------------------------------------------ */

  {
    name: 'Nachole',
    district: 'চাঁপাইনবাবগঞ্জ',
    division: 'Rajshahi',
    paurashavaClass: 'B',
  },
  {
    name: 'Naldanga',
    district: 'নাটোর',
    division: 'Rajshahi',
    paurashavaClass: 'B',
  },
  {
    name: 'Gopalpur',
    district: 'নাটোর',
    division: 'Rajshahi',
    paurashavaClass: 'B',
  },
  {
    name: 'Dhamoirhat',
    district: 'নওগাঁ',
    division: 'Rajshahi',
    paurashavaClass: 'B',
  },
  {
    name: 'Dhunat',
    district: 'বগুড়া',
    division: 'Rajshahi',
    paurashavaClass: 'B',
  },
  {
    name: 'Gabtali',
    district: 'বগুড়া',
    division: 'Rajshahi',
    paurashavaClass: 'B',
  },
  {
    name: 'Sonatala',
    district: 'বগুড়া',
    division: 'Rajshahi',
    paurashavaClass: 'B',
  },
  {
    name: 'Khetlal',
    district: 'জয়পুরহাট',
    division: 'Rajshahi',
    paurashavaClass: 'B',
  },
  {
    name: 'Mundumala',
    district: 'রাজশাহী',
    division: 'Rajshahi',
    paurashavaClass: 'B',
  },
  {
    name: 'Keshorhat',
    district: 'রাজশাহী',
    division: 'Rajshahi',
    paurashavaClass: 'B',
  },
  {
    name: 'Arani',
    district: 'রাজশাহী',
    division: 'Rajshahi',
    paurashavaClass: 'B',
  },
  {
    name: 'Durgapur',
    district: 'রাজশাহী',
    division: 'Rajshahi',
    paurashavaClass: 'B',
  },
  {
    name: 'Puthia',
    district: 'রাজশাহী',
    division: 'Rajshahi',
    paurashavaClass: 'B',
  },
  {
    name: 'Katakhali',
    district: 'রাজশাহী',
    division: 'Rajshahi',
    paurashavaClass: 'B',
  },
  {
    name: 'Atgharia',
    district: 'পাবনা',
    division: 'Rajshahi',
    paurashavaClass: 'B',
  },
  {
    name: 'Kazipur',
    district: 'সিরাজগঞ্জ',
    division: 'Rajshahi',
    paurashavaClass: 'B',
  },
  {
    name: 'Raiganj',
    district: 'সিরাজগঞ্জ',
    division: 'Rajshahi',
    paurashavaClass: 'B',
  },

  /* ------------------------------------------------------------------------ */
  /* B-Class — Rangpur                                                       */
  /* ------------------------------------------------------------------------ */

  {
    name: 'Birganj',
    district: 'দিনাজপুর',
    division: 'Rangpur',
    paurashavaClass: 'B',
  },
  {
    name: 'Hakimpur',
    district: 'দিনাজপুর',
    division: 'Rangpur',
    paurashavaClass: 'B',
  },
  {
    name: 'Sundarganj',
    district: 'গাইবান্ধা',
    division: 'Rangpur',
    paurashavaClass: 'B',
  },
  {
    name: 'Badarganj',
    district: 'রংপুর',
    division: 'Rangpur',
    paurashavaClass: 'B',
  },
  {
    name: 'Pirganj',
    district: 'রংপুর',
    division: 'Rangpur',
    paurashavaClass: 'B',
  },
  {
    name: 'Boda',
    district: 'পঞ্চগড়',
    division: 'Rangpur',
    paurashavaClass: 'B',
  },
  {
    name: 'Ranisankail',
    district: 'ঠাকুরগাঁও',
    division: 'Rangpur',
    paurashavaClass: 'B',
  },

  /* ------------------------------------------------------------------------ */
  /* B-Class — Khulna                                                        */
  /* ------------------------------------------------------------------------ */

  {
    name: 'Chalna',
    district: 'খুলনা',
    division: 'Khulna',
    paurashavaClass: 'B',
  },
  {
    name: 'Jhikargacha',
    district: 'যশোর',
    division: 'Khulna',
    paurashavaClass: 'B',
  },
  {
    name: 'Chaugachha',
    district: 'যশোর',
    division: 'Khulna',
    paurashavaClass: 'B',
  },
  {
    name: 'Bheramara',
    district: 'কুষ্টিয়া',
    division: 'Khulna',
    paurashavaClass: 'B',
  },
  {
    name: 'Mirpur',
    district: 'কুষ্টিয়া',
    division: 'Khulna',
    paurashavaClass: 'B',
  },
  {
    name: 'Harinakundu',
    district: 'ঝিনাইদহ',
    division: 'Khulna',
    paurashavaClass: 'B',
  },
  {
    name: 'Gangni',
    district: 'মেহেরপুর',
    division: 'Khulna',
    paurashavaClass: 'B',
  },
  {
    name: 'Kalaroa',
    district: 'সাতক্ষীরা',
    division: 'Khulna',
    paurashavaClass: 'B',
  },
  {
    name: 'Jibannagar',
    district: 'চুয়াডাঙ্গা',
    division: 'Khulna',
    paurashavaClass: 'B',
  },
  {
    name: 'Darshana',
    district: 'চুয়াডাঙ্গা',
    division: 'Khulna',
    paurashavaClass: 'B',
  },
  {
    name: 'Kalia',
    district: 'নড়াইল',
    division: 'Khulna',
    paurashavaClass: 'B',
  },

  /* ------------------------------------------------------------------------ */
  /* B-Class — Barishal                                                      */
  /* ------------------------------------------------------------------------ */

  {
    name: 'Mehendiganj',
    district: 'বরিশাল',
    division: 'Barishal',
    paurashavaClass: 'B',
  },
  {
    name: 'Banaripara',
    district: 'বরিশাল',
    division: 'Barishal',
    paurashavaClass: 'B',
  },
  {
    name: 'Wazirpur',
    district: 'বরিশাল',
    division: 'Barishal',
    paurashavaClass: 'B',
  },
  {
    name: 'Bhandaria',
    district: 'পিরোজপুর',
    division: 'Barishal',
    paurashavaClass: 'B',
  },
  {
    name: 'Kuakata',
    district: 'পটুয়াখালী',
    division: 'Barishal',
    paurashavaClass: 'B',
  },
  {
    name: 'Nalchity',
    district: 'ঝালকাঠি',
    division: 'Barishal',
    paurashavaClass: 'B',
  },
  {
    name: 'Daulatkhan',
    district: 'ভোলা',
    division: 'Barishal',
    paurashavaClass: 'B',
  },

  /* ------------------------------------------------------------------------ */
  /* B-Class — Sylhet                                                        */
  /* ------------------------------------------------------------------------ */

  {
    name: 'Dirai',
    district: 'সুনামগঞ্জ',
    division: 'Sylhet',
    paurashavaClass: 'B',
  },
  {
    name: 'Barlekha',
    district: 'মৌলভীবাজার',
    division: 'Sylhet',
    paurashavaClass: 'B',
  },
  {
    name: 'Kamalganj',
    district: 'মৌলভীবাজার',
    division: 'Sylhet',
    paurashavaClass: 'B',
  },
  {
    name: 'Kanaighat',
    district: 'সিলেট',
    division: 'Sylhet',
    paurashavaClass: 'B',
  },

  /* ------------------------------------------------------------------------ */
  /* C-Class — Dhaka                                                         */
  /* ------------------------------------------------------------------------ */

  {
    name: 'Sreebardi',
    district: 'শেরপুর',
    division: 'Dhaka',
    paurashavaClass: 'C',
  },
  {
    name: 'Gosairhat',
    district: 'শরীয়তপুর',
    division: 'Dhaka',
    paurashavaClass: 'C',
  },
  {
    name: 'Pakundia',
    district: 'কিশোরগঞ্জ',
    division: 'Dhaka',
    paurashavaClass: 'C',
  },
  {
    name: 'Shibpur',
    district: 'নরসিংদী',
    division: 'Dhaka',
    paurashavaClass: 'C',
  },

  /* ------------------------------------------------------------------------ */
  /* C-Class — Mymensingh                                                    */
  /* ------------------------------------------------------------------------ */

  {
    name: 'Bakshiganj',
    district: 'জামালপুর',
    division: 'Mymensingh',
    paurashavaClass: 'C',
  },
  {
    name: 'Hazarabari',
    district: 'জামালপুর',
    division: 'Mymensingh',
    paurashavaClass: 'C',
  },

  /* ------------------------------------------------------------------------ */
  /* C-Class — Chattogram                                                    */
  /* ------------------------------------------------------------------------ */

  {
    name: 'Najirhat',
    district: 'চট্টগ্রাম',
    division: 'Chattogram',
    paurashavaClass: 'C',
  },
  {
    name: 'Dohazari',
    district: 'চট্টগ্রাম',
    division: 'Chattogram',
    paurashavaClass: 'C',
  },
  {
    name: 'Baghaichhari',
    district: 'রাঙ্গামাটি',
    division: 'Chattogram',
    paurashavaClass: 'C',
  },
  {
    name: 'Hatiya',
    district: 'নোয়াখালী',
    division: 'Chattogram',
    paurashavaClass: 'C',
  },

  /* ------------------------------------------------------------------------ */
  /* C-Class — Rajshahi                                                      */
  /* ------------------------------------------------------------------------ */

  {
    name: 'Bagatipara',
    district: 'নাটোর',
    division: 'Rajshahi',
    paurashavaClass: 'C',
  },
  {
    name: 'Sariakandi',
    district: 'বগুড়া',
    division: 'Rajshahi',
    paurashavaClass: 'C',
  },
  {
    name: 'Shibganj',
    district: 'বগুড়া',
    division: 'Rajshahi',
    paurashavaClass: 'C',
  },
  {
    name: 'Kahalu',
    district: 'বগুড়া',
    division: 'Rajshahi',
    paurashavaClass: 'C',
  },
  {
    name: 'Talora',
    district: 'বগুড়া',
    division: 'Rajshahi',
    paurashavaClass: 'C',
  },
  {
    name: 'Tanore',
    district: 'রাজশাহী',
    division: 'Rajshahi',
    paurashavaClass: 'C',
  },
  {
    name: 'Tarash',
    district: 'সিরাজগঞ্জ',
    division: 'Rajshahi',
    paurashavaClass: 'C',
  },

  /* ------------------------------------------------------------------------ */
  /* C-Class — Rangpur                                                       */
  /* ------------------------------------------------------------------------ */

  {
    name: 'Domar',
    district: 'নীলফামারী',
    division: 'Rangpur',
    paurashavaClass: 'C',
  },
  {
    name: 'Haragach',
    district: 'রংপুর',
    division: 'Rangpur',
    paurashavaClass: 'C',
  },
  {
    name: 'Ghoraghat',
    district: 'দিনাজপুর',
    division: 'Rangpur',
    paurashavaClass: 'C',
  },
  {
    name: 'Biral',
    district: 'দিনাজপুর',
    division: 'Rangpur',
    paurashavaClass: 'C',
  },
  {
    name: 'Palashbari',
    district: 'গাইবান্ধা',
    division: 'Rangpur',
    paurashavaClass: 'C',
  },
  {
    name: 'Debiganj',
    district: 'পঞ্চগড়',
    division: 'Rangpur',
    paurashavaClass: 'C',
  },

  /* ------------------------------------------------------------------------ */
  /* C-Class — Khulna                                                        */
  /* ------------------------------------------------------------------------ */

  {
    name: 'Khoksa',
    district: 'কুষ্টিয়া',
    division: 'Khulna',
    paurashavaClass: 'C',
  },
  {
    name: 'Bagherpara',
    district: 'যশোর',
    division: 'Khulna',
    paurashavaClass: 'C',
  },
  {
    name: 'Lohagara',
    district: 'নড়াইল',
    division: 'Khulna',
    paurashavaClass: 'C',
  },
  {
    name: 'Shyamnagar',
    district: 'সাতক্ষীরা',
    division: 'Khulna',
    paurashavaClass: 'C',
  },

  /* ------------------------------------------------------------------------ */
  /* C-Class — Sylhet                                                        */
  /* ------------------------------------------------------------------------ */

  {
    name: 'Ajmiriganj',
    district: 'হবিগঞ্জ',
    division: 'Sylhet',
    paurashavaClass: 'C',
  },
  {
    name: 'Zakiganj',
    district: 'সিলেট',
    division: 'Sylhet',
    paurashavaClass: 'C',
  },
  {
    name: 'Bishwanath',
    district: 'সিলেট',
    division: 'Sylhet',
    paurashavaClass: 'C',
  },
];

/* -------------------------------------------------------------------------- */
/*                              Dataset Checks                                */
/* -------------------------------------------------------------------------- */

const EXPECTED_COUNTS: Record<PaurashavaClass, number> = {
  A: 205,
  B: 94,
  C: 30,
};

const isPaurashavaClass = (value: unknown): value is PaurashavaClass => {
  return value === 'A' || value === 'B' || value === 'C';
};

const verifyDataset = () => {
  const total = PAURASHAVA_DATA.length;

  if (total !== 329) {
    throw new Error(`INVALID_PAURASHAVA_DATASET_TOTAL: expected 329, got ${total}`);
  }

  const classCounts: Record<PaurashavaClass, number> = {
    A: 0,
    B: 0,
    C: 0,
  };

  const identitySet = new Set<string>();

  for (const record of PAURASHAVA_DATA) {
    classCounts[record.paurashavaClass]++;

    const identity = [normalizeDistrictName(record.district), normalizeName(record.name)].join('|');

    if (identitySet.has(identity)) {
      throw new Error(`DUPLICATE_PAURASHAVA_DATASET_RECORD: ${record.name} -> ${record.district}`);
    }

    identitySet.add(identity);
  }

  for (const paurashavaClass of ['A', 'B', 'C'] as const) {
    if (classCounts[paurashavaClass] !== EXPECTED_COUNTS[paurashavaClass]) {
      throw new Error(
        `INVALID_${paurashavaClass}_CLASS_COUNT: expected ${EXPECTED_COUNTS[paurashavaClass]}, got ${classCounts[paurashavaClass]}`,
      );
    }
  }

  return classCounts;
};

/* -------------------------------------------------------------------------- */
/*                            District Resolver                               */
/* -------------------------------------------------------------------------- */

const buildDistrictMap = async () => {
  const districts = (await District.find({ isActive: true })
    .select('_id name code division')
    .lean()) as unknown as DistrictDocument[];

  const districtMap = new Map<string, DistrictDocument>();

  for (const district of districts) {
    const normalizedName = normalizeName(district.name);

    const canonicalName = DISTRICT_ALIAS_MAP.get(normalizedName) ?? normalizedName;

    if (districtMap.has(canonicalName)) {
      const existing = districtMap.get(canonicalName);

      throw new Error(
        `DUPLICATE_DISTRICT_NAME_AFTER_NORMALIZATION: ${existing?.name} / ${district.name}`,
      );
    }

    districtMap.set(canonicalName, district);
  }

  return districtMap;
};

/* -------------------------------------------------------------------------- */
/*                         Existing UrbanLocality Checks                      */
/* -------------------------------------------------------------------------- */

const buildExistingPaurashavaMap = async () => {
  const existing = (await UrbanLocality.find({
    type: 'PAURASHAVA',
  })
    .select('_id district name code type paurashavaClass isActive')
    .lean()) as unknown as ExistingPaurashavaDocument[];

  const map = new Map<string, ExistingPaurashavaDocument>();

  for (const locality of existing) {
    const key = [locality.district.toString(), normalizeName(locality.name)].join('|');

    if (map.has(key)) {
      throw new Error(`DUPLICATE_EXISTING_PAURASHAVA: ${locality.name}`);
    }

    map.set(key, locality);
  }

  return map;
};

/* -------------------------------------------------------------------------- */
/*                              Seed Function                                 */
/* -------------------------------------------------------------------------- */

const seedPaurashavas = async () => {
  const districtMap = await buildDistrictMap();
  const existingMap = await buildExistingPaurashavaMap();

  const classCounts: Record<PaurashavaClass, number> = {
    A: 0,
    B: 0,
    C: 0,
  };

  const divisionCounts = new Map<string, number>();

  let created = 0;
  let updated = 0;

  for (const record of PAURASHAVA_DATA) {
    const districtKey = normalizeDistrictName(record.district);

    const district = districtMap.get(districtKey);

    if (!district) {
      throw new Error(`DISTRICT_NOT_FOUND_FOR_PAURASHAVA: ${record.name} -> ${record.district}`);
    }

    const divisionName = record.division;

    const existingKey = [district._id.toString(), normalizeName(record.name)].join('|');

    const existing = existingMap.get(existingKey);

    classCounts[record.paurashavaClass]++;

    divisionCounts.set(divisionName, (divisionCounts.get(divisionName) ?? 0) + 1);

    if (existing) {
      if (existing.type !== 'PAURASHAVA') {
        throw new Error(`URBAN_LOCALITY_TYPE_CONFLICT: ${record.name} -> ${record.district}`);
      }

      await UrbanLocality.updateOne(
        { _id: existing._id },
        {
          $set: {
            name: record.name,
            paurashavaClass: record.paurashavaClass,
            isActive: true,
          },
        },
      );

      updated++;
      continue;
    }

    /* ---------------------------------------------------------------------- */
    /* Deterministic Code Generation                                          */
    /* ---------------------------------------------------------------------- */

    const districtCode =
      typeof district.code === 'string' && district.code.trim()
        ? district.code.trim().toUpperCase()
        : districtKey.replace(/[^a-z0-9]+/g, '_').toUpperCase();

    const localitySlug = normalizeName(record.name)
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');

    const maxSlugLength = 30 - `PAURASHAVA_${districtCode}_`.length;

    if (maxSlugLength < 1) {
      throw new Error(`PAURASHAVA_CODE_PREFIX_TOO_LONG: ${districtCode}`);
    }

    const code = `PAURASHAVA_${districtCode}_${localitySlug.slice(0, maxSlugLength)}`;
    const duplicateCode = await UrbanLocality.findOne({
      code,
    })
      .select('_id name district type')
      .lean();

    if (duplicateCode) {
      throw new Error(`URBAN_LOCALITY_CODE_CONFLICT: ${code}`);
    }

    await UrbanLocality.create({
      district: district._id,
      name: record.name,
      code,
      type: 'PAURASHAVA',
      paurashavaClass: record.paurashavaClass,
      isActive: true,
    });

    created++;
  }

  return {
    created,
    updated,
    total: created + updated,
    classCounts,
    divisionCounts: Object.fromEntries(divisionCounts),
  };
};

/* -------------------------------------------------------------------------- */
/*                              Verification                                  */
/* -------------------------------------------------------------------------- */

const verifySeededPaurashavas = async () => {
  const counts = await UrbanLocality.aggregate<PaurashavaAggregationResult>([
    {
      $match: {
        type: 'PAURASHAVA',
        isActive: true,
      },
    },
    {
      $group: {
        _id: '$paurashavaClass',
        count: { $sum: 1 },
      },
    },
  ]);

  const result: Record<PaurashavaClass, number> = {
    A: 0,
    B: 0,
    C: 0,
  };

  for (const item of counts) {
    if (!isPaurashavaClass(item._id)) {
      throw new Error(`INVALID_PAURASHAVA_CLASS_IN_DATABASE: ${String(item._id)}`);
    }

    result[item._id] = item.count;
  }

  const total = result.A + result.B + result.C;

  if (result.A !== EXPECTED_COUNTS.A) {
    throw new Error(
      `PAURASHAVA_A_VERIFICATION_FAILED: expected ${EXPECTED_COUNTS.A}, got ${result.A}`,
    );
  }

  if (result.B !== EXPECTED_COUNTS.B) {
    throw new Error(
      `PAURASHAVA_B_VERIFICATION_FAILED: expected ${EXPECTED_COUNTS.B}, got ${result.B}`,
    );
  }

  if (result.C !== EXPECTED_COUNTS.C) {
    throw new Error(
      `PAURASHAVA_C_VERIFICATION_FAILED: expected ${EXPECTED_COUNTS.C}, got ${result.C}`,
    );
  }

  if (total !== PAURASHAVA_DATA.length) {
    throw new Error(
      `PAURASHAVA_TOTAL_VERIFICATION_FAILED: expected ${PAURASHAVA_DATA.length}, got ${total}`,
    );
  }

  return result;
};

/* -------------------------------------------------------------------------- */
/*                                  Main                                      */
/* -------------------------------------------------------------------------- */

const main = async () => {
  try {
    await mongoose.connect(MONGODB_URI);

    console.log('Connected to MongoDB.');
    console.log('');

    console.log('Verifying Paurashava dataset...');

    const datasetCounts = verifyDataset();

    console.log('Dataset verification:');
    console.log(`  A-Class : ${datasetCounts.A}`);
    console.log(`  B-Class : ${datasetCounts.B}`);
    console.log(`  C-Class : ${datasetCounts.C}`);
    console.log(`  Total   : ${PAURASHAVA_DATA.length}`);

    console.log('');
    console.log('Seeding Paurashavas...');

    const result = await seedPaurashavas();

    console.log('');
    console.log('Paurashava seed result:');
    console.log(`  Created : ${result.created}`);
    console.log(`  Updated : ${result.updated}`);
    console.log(`  Total   : ${result.total}`);

    console.log('');
    console.log('Seeded dataset counts:');
    console.log(`  A-Class : ${result.classCounts.A}`);
    console.log(`  B-Class : ${result.classCounts.B}`);
    console.log(`  C-Class : ${result.classCounts.C}`);

    console.log('');
    console.log('Division counts:');

    for (const [division, count] of Object.entries(result.divisionCounts)) {
      console.log(`  ${division.padEnd(12)} : ${count}`);
    }

    console.log('');
    console.log('Verifying seeded Paurashavas...');

    const verification = await verifySeededPaurashavas();

    console.log('');
    console.log('Paurashava seed verification:');
    console.log(`  A-Class : ${verification.A}`);
    console.log(`  B-Class : ${verification.B}`);
    console.log(`  C-Class : ${verification.C}`);
    console.log(`  Total   : ${verification.A + verification.B + verification.C}`);

    console.log('');
    console.log('Paurashava seed completed successfully.');
  } catch (error) {
    console.error('');
    console.error('Paurashava seed failed:', error);

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();

    console.log('Disconnected from MongoDB.');
  }
};

void main();
