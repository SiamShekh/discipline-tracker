import Reflection from "@/models/Reflection";
import { toDateKey } from "@/lib/utils";

export async function getReflection(userId, date) {
  const dateKey = date || toDateKey();
  return Reflection.findOne({ userId, date: dateKey }).lean();
}

export async function upsertReflection(userId, payload) {
  const dateKey = payload.date || toDateKey();
  const update = {
    wentWell: payload.wentWell ?? "",
    wentWrong: payload.wentWrong ?? "",
    lessons: payload.lessons ?? "",
  };
  return Reflection.findOneAndUpdate(
    { userId, date: dateKey },
    { $set: update, $setOnInsert: { userId, date: dateKey } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  ).lean();
}
