const Report = require("../models/Report");
const Counter = require("../models/Counter");

const COUNTER_ID = "reportId";

/**
 * Generates a unique, human-readable report ID like #SR-10001.
 *
 * Uses an atomic Mongo counter (findOneAndUpdate + $inc + upsert) instead of
 * "find the highest existing reportId, add one" -- the previous approach had
 * a read-then-write race: two concurrent submissions could both read the
 * same "last" reportId and both attempt to create the same next one, so the
 * second request would fail on the schema's unique index with a raw
 * duplicate-key error under concurrent load. A single atomic increment
 * cannot return the same value twice, even under heavy concurrency.
 */
const generateReportId = async () => {
  const counter = await Counter.findOneAndUpdate(
    { _id: COUNTER_ID },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  return `#SR-${counter.seq}`;
};

/**
 * One-time self-heal: if the counter is behind the highest reportId already
 * present in the reports collection (e.g. data was seeded/imported directly,
 * or this counter was introduced after reports already existed), bump it up
 * so newly generated IDs never collide with existing ones. Safe to call on
 * every server start; it only ever moves the counter forward.
 */
const ensureCounterAheadOfExistingReports = async () => {
  const lastReport = await Report.findOne({}, "reportId").sort({ createdAt: -1 });
  if (!lastReport || !lastReport.reportId) return;

  const match = lastReport.reportId.match(/^#SR-(\d+)$/);
  if (!match) return;

  const highestExisting = parseInt(match[1], 10);
  const counter = await Counter.findOne({ _id: COUNTER_ID });
  const currentSeq = counter ? counter.seq : 10000;

  if (highestExisting > currentSeq) {
    await Counter.findOneAndUpdate(
      { _id: COUNTER_ID },
      { $set: { seq: highestExisting } },
      { upsert: true }
    );
  }
};

module.exports = {
  generateReportId,
  ensureCounterAheadOfExistingReports,
};
