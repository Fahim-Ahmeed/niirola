export const formatBytes = (bytes: number): string => {
  if (bytes === 0) {
    return '0 Bytes';
  }

  const units = ['Bytes', 'KB', 'MB', 'GB'];
  const index = Math.floor(Math.log(bytes) / Math.log(1024));

  const safeIndex = Math.min(index, units.length - 1);

  const value = bytes / Math.pow(1024, safeIndex);

  return `${value.toFixed(value >= 10 || safeIndex === 0 ? 0 : 1)} ${units[safeIndex]}`;
};

export const formatDate = (date: string): string => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return '';
  }

  return parsedDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const getDimensions = (media: {
  width?: number;
  height?: number;
  bytes: number;
}): string => {
  if (media.width && media.height) {
    return `${media.width} × ${media.height}`;
  }

  return formatBytes(media.bytes);
};
