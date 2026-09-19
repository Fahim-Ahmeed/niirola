import 'dotenv/config';

import mongoose from 'mongoose';

import { District, Upazila } from '../models';

/* -------------------------------------------------------------------------- */
/*                              Configuration                                 */
/* -------------------------------------------------------------------------- */

const SOURCE_URL =
  'https://raw.githubusercontent.com/imran110219/geo-vault/refs/heads/main/data/countries/bd/formats/upazilas/upazilas.json';

/* -------------------------------------------------------------------------- */
/*                                Types                                       */
/* -------------------------------------------------------------------------- */

interface SourceRecord {
  id: string | number;
  district_id: string | number;
  name: string;
  is_city: boolean | string;
}

interface SourceTable {
  type?: string;
  name?: string;
  data?: SourceRecord[];
}

/* -------------------------------------------------------------------------- */
/*                              Helpers                                       */
/* -------------------------------------------------------------------------- */

const normalizeName = (value: string) => {
  return value
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\bupazila\b/g, '')
    .replace(/\bsadar\b/g, '')
    .replace(/\bdhaka\b/g, '')
    .trim();
};

const isCityRecord = (record: SourceRecord) => {
  return record.is_city === true || String(record.is_city).toLowerCase() === 'true';
};

/* -------------------------------------------------------------------------- */
/*                          Source Data Loading                               */
/* -------------------------------------------------------------------------- */

const getSourceRecords = async (): Promise<SourceRecord[]> => {
  const response = await fetch(SOURCE_URL);

  if (!response.ok) {
    throw new Error(`Failed to fetch source: ${response.status} ${response.statusText}`);
  }

  const source = (await response.json()) as SourceTable[];

  if (!Array.isArray(source)) {
    throw new Error('Unexpected source format');
  }

  const table = source.find(
    (item) => item?.type === 'table' && item?.name === 'upazilas' && Array.isArray(item?.data),
  );

  if (!table?.data) {
    throw new Error('Upazilas table not found in source');
  }

  return table.data;
};

/* -------------------------------------------------------------------------- */
/*                         Verification Logic                                 */
/* -------------------------------------------------------------------------- */

const verifySourceDistrictMapping = async () => {
  const sourceRecords = await getSourceRecords();

  console.log(`Total source records: ${sourceRecords.length}`);

  /* ---------------------------------------------------------------------- */
  /*                    Group Source Records By District                    */
  /* ---------------------------------------------------------------------- */

  const sourceDistrictGroups = new Map<string, SourceRecord[]>();

  for (const record of sourceRecords) {
    const sourceDistrictId = String(record.district_id ?? '').trim();
    if (!sourceDistrictId) {
      continue;
    }

    const group = sourceDistrictGroups.get(sourceDistrictId) ?? [];

    group.push(record);

    sourceDistrictGroups.set(sourceDistrictId, group);
  }

  /* ---------------------------------------------------------------------- */
  /*                         Load Niirola Data                              */
  /* ---------------------------------------------------------------------- */

  const districts = await District.find({
    isActive: true,
  })
    .select('_id name code')
    .lean();

  const upazilas = await Upazila.find({
    isActive: true,
    type: 'UPAZILA',
  })
    .select('_id district name')
    .lean();

  /* ---------------------------------------------------------------------- */
  /*                    Build Upazila Name Lookup                           */
  /* ---------------------------------------------------------------------- */

  const upazilaMap = new Map<
    string,
    {
      districtId: string;
      name: string;
    }[]
  >();

  for (const upazila of upazilas) {
    const normalized = normalizeName(upazila.name);

    if (!normalized) {
      continue;
    }

    const existing = upazilaMap.get(normalized) ?? [];

    existing.push({
      districtId: upazila.district.toString(),
      name: upazila.name,
    });

    upazilaMap.set(normalized, existing);
  }

  /* ---------------------------------------------------------------------- */
  /*                              Output                                    */
  /* ---------------------------------------------------------------------- */

  console.log(`Source district groups: ${sourceDistrictGroups.size}`);

  console.log('\n==============================');
  console.log('SOURCE DISTRICT VERIFICATION');
  console.log('==============================\n');

  for (const [sourceDistrictId, records] of sourceDistrictGroups) {
    const cityRecords = records.filter(isCityRecord);

    const nonCityRecords = records.filter((record) => !isCityRecord(record));

    /* -------------------------------------------------------------------- */
    /*                       Candidate Districts                            */
    /* -------------------------------------------------------------------- */

    const candidateScores = new Map<
      string,
      {
        districtId: string;
        matches: number;
        matchedNames: string[];
      }
    >();

    for (const record of nonCityRecords) {
      const normalized = normalizeName(record.name);

      if (!normalized) {
        continue;
      }

      const candidates = upazilaMap.get(normalized) ?? [];

      for (const candidate of candidates) {
        const existing = candidateScores.get(candidate.districtId);

        if (existing) {
          existing.matches += 1;

          if (!existing.matchedNames.includes(candidate.name)) {
            existing.matchedNames.push(candidate.name);
          }

          continue;
        }

        candidateScores.set(candidate.districtId, {
          districtId: candidate.districtId,
          matches: 1,
          matchedNames: [candidate.name],
        });
      }
    }

    /* -------------------------------------------------------------------- */
    /*                       Resolve Candidates                             */
    /* -------------------------------------------------------------------- */

    const candidates = [...candidateScores.values()]
      .sort((a, b) => b.matches - a.matches)
      .map((candidate) => {
        const district = districts.find((item) => item._id.toString() === candidate.districtId);

        return {
          districtId: candidate.districtId,
          districtName: district?.name ?? 'UNKNOWN',
          districtCode: district?.code ?? 'UNKNOWN',
          matches: candidate.matches,
          matchedNames: candidate.matchedNames,
        };
      });

    const best = candidates[0];
    const second = candidates[1];

    /* -------------------------------------------------------------------- */
    /*                            Confidence                                */
    /* -------------------------------------------------------------------- */

    let confidence: 'HIGH' | 'MEDIUM' | 'LOW' | 'NO_MATCH' = 'NO_MATCH';

    if (best) {
      if (best.matches >= 5 && (!second || best.matches > second.matches)) {
        confidence = 'HIGH';
      } else if (best.matches >= 3 && (!second || best.matches > second.matches)) {
        confidence = 'MEDIUM';
      } else {
        confidence = 'LOW';
      }
    }

    /* -------------------------------------------------------------------- */
    /*                             Print Result                              */
    /* -------------------------------------------------------------------- */

    console.log(`sourceDistrictId: ${sourceDistrictId}`);

    console.log(`totalRecords    : ${records.length}`);

    console.log(`cityRecords     : ${cityRecords.length}`);

    console.log(`nonCityRecords  : ${nonCityRecords.length}`);

    console.log(`confidence      : ${confidence}`);

    console.log('candidates:');

    if (candidates.length === 0) {
      console.log('  None');
    } else {
      for (const candidate of candidates) {
        console.log(`  - ${candidate.districtName} (${candidate.districtCode})`);

        console.log(`    matches: ${candidate.matches}`);

        console.log(`    names  : ${candidate.matchedNames.join(', ')}`);
      }
    }

    /* -------------------------------------------------------------------- */
    /*                         City Records                                 */
    /* -------------------------------------------------------------------- */

    if (cityRecords.length > 0) {
      console.log('city records:');

      for (const record of cityRecords) {
        console.log(`  - ${record.name} [source id: ${record.id}]`);
      }
    }

    /* -------------------------------------------------------------------- */
    /*                          Warnings                                    */
    /* -------------------------------------------------------------------- */

    if (best && second && best.matches === second.matches) {
      console.log('WARNING: TIED DISTRICT MATCH — manual verification required');
    }

    console.log('\n------------------------------\n');
  }
};

/* -------------------------------------------------------------------------- */
/*                                  Main                                      */
/* -------------------------------------------------------------------------- */

const main = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI as string);

    console.log('Connected to MongoDB.\n');

    await verifySourceDistrictMapping();

    console.log('Verification completed successfully.');
  } catch (error) {
    console.error('\nVerification failed.');
    console.error(error);
  } finally {
    await mongoose.disconnect();

    console.log('Disconnected.');
  }
};

void main();
