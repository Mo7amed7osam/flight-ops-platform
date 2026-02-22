import dayjs from "dayjs";
import { ComplaintModel } from "../models/Complaint.js";
import { ServiceRequestModel } from "../models/ServiceRequest.js";
import type { FilterQuery } from "mongoose";

export async function buildPerformanceReport(baseFilter: FilterQuery<any>, date?: string) {
  const dayStart = date ? dayjs(date).startOf("day").toDate() : dayjs().startOf("day").toDate();
  const dayEnd = date ? dayjs(date).endOf("day").toDate() : dayjs().endOf("day").toDate();

  const filter = {
    ...baseFilter,
    createdAt: { $gte: dayStart, $lte: dayEnd },
  };

  const [totals, completed, delayed, groupedByFunction, complaintCount] = await Promise.all([
    ServiceRequestModel.countDocuments(filter),
    ServiceRequestModel.countDocuments({ ...filter, status: "COMPLETED" }),
    ServiceRequestModel.countDocuments({
      ...filter,
      status: "COMPLETED",
      $expr: {
        $gt: [{ $subtract: ["$timeline.completedAt", "$timeline.requestedAt"] }, 30 * 60 * 1000],
      },
    }),
    ServiceRequestModel.aggregate([
      { $match: filter },
      {
        $group: {
          _id: "$serviceFunction",
          requests: { $sum: 1 },
          completed: {
            $sum: {
              $cond: [{ $eq: ["$status", "COMPLETED"] }, 1, 0],
            },
          },
        },
      },
      { $sort: { requests: -1 } },
    ]),
    ComplaintModel.countDocuments({ createdAt: { $gte: dayStart, $lte: dayEnd } }),
  ]);

  return {
    date: dayjs(dayStart).format("YYYY-MM-DD"),
    totals,
    completed,
    completionRate: totals ? Number(((completed / totals) * 100).toFixed(2)) : 0,
    delayed,
    onTimePerformance: completed ? Number((((completed - delayed) / completed) * 100).toFixed(2)) : 0,
    complaintCount,
    byFunction: groupedByFunction,
  };
}
