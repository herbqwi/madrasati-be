export const validatePalestinianId = (id: string): boolean => {
  if (!/^\d{9}$/.test(id)) return false;

  const digits = id.padStart(9, '0').split('').map(Number);
  let sum = 0;

  for (let i = 0; i < 9; i++) {
    const weight = i % 2 === 0 ? 1 : 2;
    const digit = digits[i];
    if (digit === undefined) return false;
    let product = digit * weight;

    if (product > 9) {
      product = Math.floor(product / 10) + (product % 10);
    }

    sum += product;
  }

  return sum % 10 === 0;
};


