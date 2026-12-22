// Sets a new password for one admin login on the live site.
// Run: node scripts/set-admin-password.mjs <email> <env file from `vercel env pull`>
// The password is typed at a hidden prompt and never shown or saved anywhere but as a hash.
import fs from "node:fs";
import readline from "node:readline";
import bcrypt from "bcryptjs";
import { createClient } from "@libsql/client";

const [email, envPath] = process.argv.slice(2);
if (!email || !envPath) {
  console.error("Usage: node scripts/set-admin-password.mjs <email> <env file>");
  process.exit(1);
}

const env = Object.fromEntries(
  fs
    .readFileSync(envPath, "utf8")
    .split(/\r?\n/)
    .map((line) => line.match(/^(\w+)="?(.*?)"?$/))
    .filter(Boolean)
    .map((m) => [m[1], m[2]]),
);
if (!env.TURSO_DATABASE_URL || !env.TURSO_AUTH_TOKEN) {
  console.error("That env file has no live database details.");
  process.exit(1);
}

// One prompt for both questions; what is typed is not echoed.
const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
let prompt = "";
rl._writeToOutput = (text) => {
  if (text.includes(prompt)) rl.output.write(prompt);
};
// Lines typed before a question is asked wait here instead of being lost.
const typed = [];
let waiting = null;
rl.on("line", (line) => (waiting ? (waiting(line), (waiting = null)) : typed.push(line)));
const askHidden = (question) =>
  new Promise((resolve) => {
    prompt = question;
    rl.output.write(question);
    const done = (answer) => {
      process.stdout.write("\n");
      resolve(answer);
    };
    if (typed.length) done(typed.shift());
    else waiting = done;
  });

const db = createClient({ url: env.TURSO_DATABASE_URL, authToken: env.TURSO_AUTH_TOKEN });
const found = await db.execute({ sql: "SELECT id FROM AdminUser WHERE email = ?", args: [email.toLowerCase()] });
if (!found.rows.length) {
  console.error(`No admin login with the email ${email}.`);
  process.exit(1);
}

const password = await askHidden("New password (at least 10 characters): ");
if (password.length < 10) {
  console.error("Too short. Nothing was changed.");
  rl.close();
  process.exit(1);
}
if ((await askHidden("Type it again: ")) !== password) {
  console.error("The two did not match. Nothing was changed.");
  rl.close();
  process.exit(1);
}

await db.execute({
  sql: "UPDATE AdminUser SET passwordHash = ? WHERE email = ?",
  args: [await bcrypt.hash(password, 11), email.toLowerCase()],
});
await db.execute({ sql: "DELETE FROM LoginFailure WHERE key = ?", args: [`admin:${email.toLowerCase()}`] });
rl.close();
console.log(`Done. Sign in at /admin/login with ${email} and your new password.`);
