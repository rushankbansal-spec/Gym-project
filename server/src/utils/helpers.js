import { v4 as uuidv4 } from 'uuid';

export function generateId() {
  return uuidv4();
}

export function calculateBMI(weightKg, heightCm) {
  if (!weightKg || !heightCm) return null;
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

export function generateMembershipId() {
  const prefix = 'GYM';
  const num = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${num}`;
}

export function paginate(query, page = 1, limit = 20) {
  const offset = (page - 1) * limit;
  return { limit, offset, page };
}
