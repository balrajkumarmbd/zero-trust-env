import fs from 'fs';
import path from 'path';
import chalk from 'chalk';
import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';

function getDerivedKey(password, salt) {
  return crypto.pbkdf2Sync(password, salt, 100000, 32, 'sha256');
}

export function runEncrypt(filePath, options) {
  const fullPath = path.resolve(process.cwd(), filePath);

  if (!fs.existsSync(fullPath)) {
    console.error(chalk.red(`Error: Could not find file at ${fullPath}`));
    process.exit(1);
  }

  const { password } = options;
  if (!password) {
    console.error(chalk.red('Password is required for encryption'));
    process.exit(1);
  }

  try {
    const fileContent = fs.readFileSync(fullPath, 'utf8');
    
    // Generate salt and iv
    const salt = crypto.randomBytes(16);
    const iv = crypto.randomBytes(12);
    
    const key = getDerivedKey(password, salt);
    
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    
    let encrypted = cipher.update(fileContent, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag();

    const outputPayload = JSON.stringify({
      salt: salt.toString('hex'),
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex'),
      data: encrypted
    });

    const parsedPath = path.parse(fullPath);
    const outputPath = path.join(parsedPath.dir, `${parsedPath.base}.encrypted`);
    
    fs.writeFileSync(outputPath, outputPayload, 'utf8');

    console.log(chalk.green(`\nSuccess! Encrypted file saved to ${outputPath}`));

  } catch (error) {
    console.error(chalk.red(`Encryption failed: ${error.message}`));
  }
}

export function runDecrypt(filePath, options) {
  const fullPath = path.resolve(process.cwd(), filePath);

  if (!fs.existsSync(fullPath)) {
    console.error(chalk.red(`Error: Could not find file at ${fullPath}`));
    process.exit(1);
  }

  const { password } = options;
  if (!password) {
    console.error(chalk.red('Password is required for decryption'));
    process.exit(1);
  }

  try {
    const fileContent = fs.readFileSync(fullPath, 'utf8');
    const payload = JSON.parse(fileContent);

    const salt = Buffer.from(payload.salt, 'hex');
    const iv = Buffer.from(payload.iv, 'hex');
    const authTag = Buffer.from(payload.authTag, 'hex');
    
    const key = getDerivedKey(password, salt);

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);
    
    let decrypted = decipher.update(payload.data, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    const parsedPath = path.parse(fullPath);
    const originalName = parsedPath.name.replace(/\.encrypted$/, '') || '.env';
    const outputPath = path.join(parsedPath.dir, originalName + '.decrypted');
    
    fs.writeFileSync(outputPath, decrypted, 'utf8');

    console.log(chalk.green(`\nSuccess! Decrypted file saved to ${outputPath}`));

  } catch (error) {
    console.error(chalk.red(`Decryption failed: Incorrect password or corrupted file.`));
  }
}
