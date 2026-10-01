/**
 * Zero-dependency ANSI color logger
 */

const colors = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  cyan: "\x1b[36m",
};

export const logger = {
  info: (msg: string) => console.log(`${colors.cyan}ℹ${colors.reset} ${msg}`),
  success: (msg: string) => console.log(`${colors.green}✔${colors.reset} ${msg}`),
  warn: (msg: string) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  error: (msg: string) => console.error(`${colors.red}✖${colors.reset} ${msg}`),
  dim: (msg: string) => `${colors.dim}${msg}${colors.reset}`,
  bold: (msg: string) => `${colors.bold}${msg}${colors.reset}`,
  cyan: (msg: string) => `${colors.cyan}${msg}${colors.reset}`,
};
