/**
 * Model Utilities
 */

export function generateUUID() {
  return crypto.randomUUID();
}

export function now() {
  return new Date();
}

export function validateData(schema, data) {
  const errors = [];
  
  for (const [field, expectedType] of Object.entries(schema)) {
    if (data[field] === undefined || data[field] === null) {
      continue;
    }

    const actualType = typeof data[field];
    
    if (expectedType === 'timestamp') {
      const isValid = data[field] instanceof Date || 
                      (typeof data[field] === 'string' && !isNaN(Date.parse(data[field]))) ||
                      (data[field]?.toDate && typeof data[field].toDate === 'function');
      if (!isValid) {
        errors.push(`${field}: expected timestamp, got ${actualType}`);
      }
    } else if (expectedType === 'number') {
      if (actualType !== 'number' || isNaN(data[field])) {
        errors.push(`${field}: expected number, got ${actualType}`);
      }
    } else if (expectedType === 'boolean') {
      if (actualType !== 'boolean') {
        errors.push(`${field}: expected boolean, got ${actualType}`);
      }
    } else if (expectedType === 'string') {
      if (actualType !== 'string') {
        errors.push(`${field}: expected string, got ${actualType}`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
