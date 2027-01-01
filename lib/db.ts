import { MongoClient } from "mongodb";

let client: Promise<MongoClient> | undefined;

export async function db() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI set nahi hai");
  client ??= new MongoClient(uri, { serverSelectionTimeoutMS: 7000 }).connect().catch((e) => {
    client = undefined;
    throw e;
  });
  return (await client).db("gifts");
}
