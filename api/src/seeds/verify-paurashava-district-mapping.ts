import 'dotenv/config';

import fs from 'node:fs/promises';
import path from 'node:path';

import mongoose from 'mongoose';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';

import { District } from '../models';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI is not defined');
}

const PDF_URLS = {
  A: 'https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-lgd/2024/12/d998175f5644402293edbefbf4129c58.pdf',

  B: 'https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-lgd/2024/12/fec787697eb14709a1a56758b3c3b2e4.pdf',

  C: 'https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-lgd/2024/12/478a7f5e1bba44eab7cc6e4351db0232.pdf',
} as const;

type PaurashavaClass = keyof typeof PDF_URLS;

interface PdfTextResult {
  className: PaurashavaClass;
  url: string;
  text: string;
  pages: number;
}

const normalizeName = (value: string) =>
  value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[‐-‒–—]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();

const districtAliases: Record<string, string> = {
  chittagong: 'chattogram',
  chattogram: 'chattogram',

  comilla: 'cumilla',
  cumilla: 'cumilla',

  barisal: 'barishal',
  barishal: 'barishal',

  jessore: 'jashore',
  jashore: 'jashore',

  bogra: 'bogura',
  bogura: 'bogura',

  "cox's bazar": "cox's bazar",
  'coxs bazar': "cox's bazar",
  'cox bazar': "cox's bazar",

  sylhet: 'sylhet',
  dhaka: 'dhaka',
  rangpur: 'rangpur',
  rajshahi: 'rajshahi',
};

const normalizeDistrictName = (value: string) => {
  const normalized = normalizeName(value);

  return districtAliases[normalized] ?? normalized;
};

const downloadPdf = async (className: PaurashavaClass, url: string) => {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Failed to download ${className}-class Paurashava PDF: ${response.status} ${response.statusText}`,
    );
  }

  const arrayBuffer = await response.arrayBuffer();

  const buffer = Buffer.from(arrayBuffer);

  const tempDir = path.join(process.cwd(), 'tmp');

  await fs.mkdir(tempDir, { recursive: true });

  const filePath = path.join(tempDir, `paurashava-${className.toLowerCase()}.pdf`);

  await fs.writeFile(filePath, buffer);

  return filePath;
};

const extractPdfText = async (className: PaurashavaClass, url: string): Promise<PdfTextResult> => {
  const filePath = await downloadPdf(className, url);

  const data = new Uint8Array(await fs.readFile(filePath));

  const pdf = await pdfjsLib.getDocument({
    data,
    useWorkerFetch: false,
    isEvalSupported: false,
  }).promise;

  const pages: string[] = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);

    const content = await page.getTextContent();

    const pageText = content.items
      .map((item) => {
        if ('str' in item && typeof item.str === 'string') {
          return item.str;
        }

        return '';
      })
      .filter(Boolean)
      .join(' ');

    pages.push(pageText);
  }

  return {
    className,
    url,
    text: pages.join('\n'),
    pages: pdf.numPages,
  };
};

const printPdfSample = (result: PdfTextResult) => {
  console.log('');
  console.log(`========== ${result.className}-CLASS PDF ==========`);

  console.log(`Pages : ${result.pages}`);
  console.log(`Chars : ${result.text.length}`);

  const lines = result.text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  console.log(`Lines : ${lines.length}`);

  console.log('');
  console.log('First 40 lines:');

  lines.slice(0, 40).forEach((line, index) => {
    console.log(`${String(index + 1).padStart(2, '0')}: ${line}`);
  });
};

const main = async () => {
  await mongoose.connect(MONGODB_URI);

  console.log('Connected to MongoDB.');

  try {
    console.log('');
    console.log('Fetching official LGD Paurashava PDFs...');

    const districts = await District.find({
      isActive: true,
    })
      .select('_id name code division')
      .sort({ name: 1 })
      .lean();

    console.log('');
    console.log(`Active Niirola districts: ${districts.length}`);

    console.log('');
    console.log('Normalized district names:');

    districts.forEach((district) => {
      console.log(`- ${district.name} -> ${normalizeDistrictName(district.name)}`);
    });

    const results = await Promise.all(
      (Object.entries(PDF_URLS) as [PaurashavaClass, string][]).map(([className, url]) =>
        extractPdfText(className, url),
      ),
    );

    results.forEach(printPdfSample);

    console.log('');
    console.log('==============================================');
    console.log('PDF extraction completed successfully.');
    console.log('No database changes were made.');
    console.log('==============================================');
  } finally {
    await mongoose.disconnect();

    console.log('');
    console.log('Disconnected from MongoDB.');
  }
};

main().catch((error) => {
  console.error('');
  console.error('Paurashava verification failed:');
  console.error(error);

  process.exit(1);
});
