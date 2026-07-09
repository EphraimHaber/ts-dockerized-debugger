import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildUserReport, type User } from "../services/user-report.js";

const dataPath = resolve(process.env.USER_DATA ?? "src/data/users.json");

console.log(`Loading users from ${dataPath}…`);

const raw = readFileSync(dataPath, "utf8");
const users = JSON.parse(raw) as User[];

console.log(`Loaded ${users.length} users. Building report…`);

const report = buildUserReport(users);

console.log("Report:");
console.log(JSON.stringify(report, null, 2));
