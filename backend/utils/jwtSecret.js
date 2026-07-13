function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret && process.env.NODE_ENV === 'production') {
    console.error('FATAL: Set JWT_SECRET in production.');
    process.exit(1);
  }
  return secret || 'dev_only_change_me';
}

module.exports = { getJwtSecret };
