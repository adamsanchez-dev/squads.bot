import { MongoClient } from 'mongodb'

const client = new MongoClient(process.env.DB_URI!)
export const database = (name: string) => {
  return client.db(name)
}