// Rotates the admin password: npm run admin:set-password
// Reads ADMIN_EMAIL and ADMIN_PASSWORD from the environment (.env is loaded by lib/db).
import bcrypt from "bcryptjs";
import { db } from "../lib/db";

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD.");
  }
  if (password.length < 12) {
    throw new Error("ADMIN_PASSWORD must be at least 12 characters.");
  }

  await db.adminUser.update({
    where: { email },
    data: { password: await bcrypt.hash(password, 10) },
  });
  console.log(`Password updated for ${email}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
