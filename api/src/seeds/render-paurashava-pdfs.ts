import 'dotenv/config';

import fs from 'node:fs/promises';
import path from 'node:path';

import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';

const PDF_URLS = {
  A: 'https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-lgd/2024/12/d998175f5644402293edbefbf4129c58.pdf',

  B: 'https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-lgd/2024/12/fec787697eb14709a1a56758b3c3b2e4.pdf',

  C: 'https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-lgd/2024/12/478a7f5e1bba44eab7cc6e4351db0232.pdf',
} as const;

type PaurashavaClass = keyof typeof PDF_URLS;

const OUTPUT_DIR = path.join(process.cwd(), 'tmp', 'paurashava-pdfs');

const SCALE = 2;

const downloadPdf = async (className: PaurashavaClass, url: string) => {
  console.log(`Downloading ${className}-Class PDF...`);

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Failed to download ${className}-Class PDF: ${response.status} ${response.statusText}`,
    );
  }

  const arrayBuffer = await response.arrayBuffer();

  return new Uint8Array(arrayBuffer);
};

const renderPdf = async (className: PaurashavaClass, pdfData: Uint8Array) => {
  const pdf = await pdfjsLib.getDocument({
    data: pdfData,
    useWorkerFetch: false,
    isEvalSupported: false,
  }).promise;

  console.log(`${className}-Class pages: ${pdf.numPages}`);

  const classDir = path.join(OUTPUT_DIR, className.toLowerCase());

  await fs.mkdir(classDir, {
    recursive: true,
  });

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);

    const viewport = page.getViewport({
      scale: SCALE,
    });

    const canvasModule = await import('@napi-rs/canvas');

    const canvas = canvasModule.createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));

    const context = canvas.getContext('2d');

    await page.render({
      canvasContext: context as never,
      viewport,
    }).promise;

    const outputPath = path.join(classDir, `page-${pageNumber}.png`);

    const pngBuffer = canvas.toBuffer('image/png');

    await fs.writeFile(outputPath, pngBuffer);

    console.log(`  Rendered: ${outputPath}`);
  }
};

const main = async () => {
  console.log('');
  console.log('==============================================');
  console.log('Paurashava PDF Renderer');
  console.log('==============================================');
  console.log('');

  await fs.mkdir(OUTPUT_DIR, {
    recursive: true,
  });

  for (const [className, url] of Object.entries(PDF_URLS) as [PaurashavaClass, string][]) {
    const pdfData = await downloadPdf(className, url);

    await renderPdf(className, pdfData);

    console.log('');
  }

  console.log('==============================================');
  console.log('PDF rendering completed successfully.');
  console.log(`Output directory: ${OUTPUT_DIR}`);
  console.log('No database changes were made.');
  console.log('==============================================');
};

main().catch((error) => {
  console.error('');
  console.error('PDF rendering failed:');
  console.error(error);

  process.exit(1);
});
