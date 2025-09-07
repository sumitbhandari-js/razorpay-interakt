import { MongoClient, Db } from "mongodb";

const uri = process.env.MONGODB_URI!;
const dbName = process.env.MONGODB_DB ?? "test";

if (!uri) throw new Error("Please set MONGODB_URI in .env.local");

declare global {
  // eslint-disable-next-line no-var
  var _mongo: { client: MongoClient; db: Db } | undefined;
}

export async function connectToDatabase() {
  if (global._mongo?.db) return { client: global._mongo.client, db: global._mongo.db };

  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(dbName);
  global._mongo = { client, db };
  return { client, db };
}
