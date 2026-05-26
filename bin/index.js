#!/usr/bin/env node

import { program } from 'commander';
import { runEncrypt, runDecrypt } from '../src/index.js';

program
  .name('zero-trust-env')
  .description('Encrypt and decrypt .env files securely')
  .version('1.0.0');

program
  .command('encrypt')
  .description('Encrypts a .env file to .env.encrypted')
  .argument('<path>', 'Path to the .env file')
  .requiredOption('-p, --password <password>', 'Password for encryption')
  .action(runEncrypt);

program
  .command('decrypt')
  .description('Decrypts a .env.encrypted file back to .env format')
  .argument('<path>', 'Path to the .env.encrypted file')
  .requiredOption('-p, --password <password>', 'Password for decryption')
  .action(runDecrypt);

program.parse(process.argv);
