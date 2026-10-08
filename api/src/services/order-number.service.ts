import type { ClientSession } from 'mongoose';
import { OrderNumberCounter } from '../models';

const getDhakaDateKey = (date: Date): string => {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(date)
    .replace(/-/g, '');
};

export const generateOrderNumber = async (
  session?: ClientSession,
): Promise<string> => {
  const dateKey = getDhakaDateKey(new Date());

  const counter = await OrderNumberCounter.findOneAndUpdate(
    {
      date: dateKey,
    },
    {
      $inc: {
        sequence: 1,
      },
    },
    {
      returnDocument: 'after',
      upsert: true,
      setDefaultsOnInsert: true,
      ...(session ? { session } : {}),
    },
  );

  if (!counter) {
    throw new Error('ORDER_NUMBER_GENERATION_FAILED');
  }

  if (counter.sequence > 999999) {
    throw new Error('ORDER_NUMBER_DAILY_LIMIT_REACHED');
  }

  const sequence = String(counter.sequence).padStart(6, '0');

  return `NR-${dateKey}-${sequence}`;
};